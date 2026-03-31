using System.Text;
using System.Text.Json;
using Confluent.Kafka;
using Confluent.Kafka.Admin;
using MarketService.Common;
using MarketService.Interface;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;

namespace MarketService.Messaging;

public sealed class KafkaConsumerService : BackgroundService
{
    private readonly IServiceScopeFactory _serviceScopeFactory;
    private readonly KafkaOptions _kafkaOptions;
    private readonly ILogger<KafkaConsumerService> _logger;

    public KafkaConsumerService(
        IServiceScopeFactory serviceScopeFactory,
        IOptions<KafkaOptions> kafkaOptions,
        ILogger<KafkaConsumerService> logger)
    {
        _serviceScopeFactory = serviceScopeFactory;
        _kafkaOptions = kafkaOptions.Value;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        var consumerConfig = new ConsumerConfig
        {
            BootstrapServers = _kafkaOptions.BootstrapServers,
            GroupId = _kafkaOptions.GroupId,
            AutoOffsetReset = AutoOffsetReset.Earliest,
            EnableAutoCommit = true,
            AllowAutoCreateTopics = true,
        };

        var producerConfig = new ProducerConfig
        {
            BootstrapServers = _kafkaOptions.BootstrapServers,
            AllowAutoCreateTopics = true,
        };

        using var consumer = new ConsumerBuilder<Ignore, string>(consumerConfig).Build();
        using var producer = new ProducerBuilder<Null, string?>(producerConfig).Build();

        await EnsureTopicsAsync(stoppingToken);

        consumer.Subscribe(KafkaTopics.All);

        _logger.LogInformation("Market Kafka consumer connected to {Broker} listening on {Topics}", _kafkaOptions.BootstrapServers, string.Join(", ", KafkaTopics.All));

        try
        {
            while (!stoppingToken.IsCancellationRequested)
            {
                ConsumeResult<Ignore, string>? consumeResult;

                try
                {
                    consumeResult = consumer.Consume(stoppingToken);
                }
                catch (ConsumeException exception)
                {
                    _logger.LogError(exception, "Kafka consume error in market-service");
                    continue;
                }

                await ProcessMessageAsync(consumeResult, producer, stoppingToken);
            }
        }
        catch (OperationCanceledException)
        {
            _logger.LogInformation("Stopping market-service Kafka consumer");
        }
        finally
        {
            consumer.Close();
        }
    }

    private async Task ProcessMessageAsync(
        ConsumeResult<Ignore, string> consumeResult,
        IProducer<Null, string?> producer,
        CancellationToken cancellationToken)
    {
        var correlationId = ReadHeader(consumeResult.Message.Headers, KafkaHeaders.CorrelationId);
        var replyTopic = ReadHeader(consumeResult.Message.Headers, KafkaHeaders.ReplyTopic);
        var replyPartition = ReadHeader(consumeResult.Message.Headers, KafkaHeaders.ReplyPartition);

        if (string.IsNullOrWhiteSpace(correlationId) || string.IsNullOrWhiteSpace(replyTopic))
        {
            _logger.LogWarning("Ignoring Kafka message on topic {Topic} because reply headers are missing", consumeResult.Topic);
            return;
        }

        try
        {
            using var scope = _serviceScopeFactory.CreateScope();
            var controller = scope.ServiceProvider.GetRequiredService<IMarketController>();
            var response = await controller.HandleAsync(consumeResult.Topic, consumeResult.Message.Value, cancellationToken);

            await ReplyAsync(producer, replyTopic, replyPartition, correlationId, response, error: null);
            _logger.LogInformation("Processed topic {Topic} with correlationId {CorrelationId}", consumeResult.Topic, correlationId);
        }
        catch (MarketRpcException exception)
        {
            await ReplyAsync(producer, replyTopic, replyPartition, correlationId, response: null, error: exception.ToPayload());
            _logger.LogWarning("Business error on topic {Topic}: {Message}", consumeResult.Topic, exception.Message);
        }
        catch (Exception exception)
        {
            _logger.LogError(exception, "Unhandled error while processing topic {Topic}", consumeResult.Topic);

            var errorPayload = MarketRpcException
                .Internal("Ocorreu um erro interno ao processar a solicitacao.")
                .ToPayload();

            await ReplyAsync(producer, replyTopic, replyPartition, correlationId, response: null, error: errorPayload);
        }
    }

    private async Task ReplyAsync(
        IProducer<Null, string?> producer,
        string replyTopic,
        string? replyPartition,
        string correlationId,
        object? response,
        MarketErrorPayload? error)
    {
        var message = new Message<Null, string?>
        {
            Value = response == null ? null : Serialize(response),
            Headers = new Headers
            {
                new Header(KafkaHeaders.CorrelationId, Encoding.UTF8.GetBytes(correlationId)),
                new Header(KafkaHeaders.NestIsDisposed, Array.Empty<byte>()),
            },
        };

        if (error != null)
        {
            message.Headers.Add(KafkaHeaders.NestError, Encoding.UTF8.GetBytes(Serialize(error)));
        }

        if (int.TryParse(replyPartition, out var partition))
        {
            await producer.ProduceAsync(new TopicPartition(replyTopic, new Partition(partition)), message);
            return;
        }

        await producer.ProduceAsync(replyTopic, message);
    }

    private static string? ReadHeader(Headers headers, string key)
    {
        var header = headers.LastOrDefault(candidate => candidate.Key == key);
        return header == null ? null : Encoding.UTF8.GetString(header.GetValueBytes());
    }

    private static string Serialize(object payload)
    {
        return payload is string text
            ? text
            : JsonSerializer.Serialize(payload, MarketJson.SerializerOptions);
    }

    private async Task EnsureTopicsAsync(CancellationToken cancellationToken)
    {
        var adminConfig = new AdminClientConfig
        {
            BootstrapServers = _kafkaOptions.BootstrapServers,
        };

        using var adminClient = new AdminClientBuilder(adminConfig).Build();

        var desiredTopics = KafkaTopics.All
            .Select(topic => new TopicSpecification
            {
                Name = topic,
                NumPartitions = 1,
                ReplicationFactor = 1,
            })
            .Concat(KafkaTopics.All.Select(topic => new TopicSpecification
            {
                Name = $"{topic}.reply",
                NumPartitions = 1,
                ReplicationFactor = 1,
            }))
            .ToArray();

        var existingTopics = adminClient
            .GetMetadata(TimeSpan.FromSeconds(10))
            .Topics
            .Select(topic => topic.Topic)
            .ToHashSet(StringComparer.Ordinal);

        var missingTopics = desiredTopics
            .Where(topic => !existingTopics.Contains(topic.Name))
            .ToArray();

        if (missingTopics.Length == 0)
        {
            _logger.LogInformation("Kafka product topics already exist");
            return;
        }

        try
        {
            cancellationToken.ThrowIfCancellationRequested();
            await adminClient.CreateTopicsAsync(missingTopics);
            await WaitForTopicLeadersAsync(adminClient, missingTopics.Select(topic => topic.Name).ToArray(), cancellationToken);
        }
        catch (CreateTopicsException exception) when (exception.Results.All(result =>
            result.Error.Code == ErrorCode.TopicAlreadyExists ||
            result.Error.Reason.Contains("already exists", StringComparison.OrdinalIgnoreCase)))
        {
            _logger.LogInformation("Kafka product topics already exist");
        }
    }

    private async Task WaitForTopicLeadersAsync(
        IAdminClient adminClient,
        IReadOnlyCollection<string> topicNames,
        CancellationToken cancellationToken)
    {
        const int maxAttempts = 10;

        for (var attempt = 1; attempt <= maxAttempts; attempt++)
        {
            cancellationToken.ThrowIfCancellationRequested();

            var metadata = adminClient.GetMetadata(TimeSpan.FromSeconds(10));
            var topicsReady = metadata.Topics
                .Where(topic => topicNames.Contains(topic.Topic, StringComparer.Ordinal))
                .All(topic => topic.Partitions.Count > 0 && topic.Partitions.All(partition => partition.Leader >= 0));

            if (topicsReady)
            {
                _logger.LogInformation("Kafka product topics are ready with elected leaders");
                return;
            }

            _logger.LogInformation(
                "Waiting for Kafka topic leaders election for topics: {Topics}. Attempt {Attempt}/{MaxAttempts}",
                string.Join(", ", topicNames),
                attempt,
                maxAttempts);

            await Task.Delay(TimeSpan.FromMilliseconds(500), cancellationToken);
        }

        throw new InvalidOperationException(
            $"Kafka topics did not become ready in time: {string.Join(", ", topicNames)}");
    }
}