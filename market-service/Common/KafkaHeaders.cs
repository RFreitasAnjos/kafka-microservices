namespace MarketService.Common;

public static class KafkaHeaders
{
    public const string CorrelationId = "kafka_correlationId";
    public const string ReplyTopic = "kafka_replyTopic";
    public const string ReplyPartition = "kafka_replyPartition";
    public const string NestError = "kafka_nest-err";
    public const string NestIsDisposed = "kafka_nest-is-disposed";
}