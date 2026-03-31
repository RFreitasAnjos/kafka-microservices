using System.ComponentModel.DataAnnotations;
using System.Text.Json;
using MarketService.Common;
using MarketService.DTO;
using MarketService.Interface;

namespace MarketService.Controllers
{
   public class MarketController : IMarketController
   {
      private readonly IMarketService _marketService;

      public MarketController(IMarketService marketService)
      {
         _marketService = marketService;
      }

      public async Task<object?> HandleAsync(string topic, string? payload, CancellationToken cancellationToken = default)
      {
         return topic switch
         {
            KafkaTopics.FindAll => await _marketService.GetProductsAsync(cancellationToken),
            KafkaTopics.FindOne => await HandleByIdAsync(payload, cancellationToken),
            KafkaTopics.Create => await _marketService.CreateProductAsync(
               DeserializeAndValidate<ProductCreateDto>(payload),
               cancellationToken),
            KafkaTopics.Update => await HandleUpdateAsync(payload, cancellationToken),
            KafkaTopics.Remove => await HandleDeleteAsync(payload, cancellationToken),
            _ => throw MarketRpcException.BadRequest("Topico invalido", new[] { $"Topico nao suportado: {topic}" }),
         };
      }

      private async Task<object> HandleDeleteAsync(string? payload, CancellationToken cancellationToken)
      {
         var request = DeserializeRequired<DeleteProductRequest>(payload);
         if (request.Id <= 0)
         {
            throw MarketRpcException.BadRequest("Payload invalido", new[] { "O id do produto deve ser maior que zero." });
         }

         return await _marketService.DeleteProductAsync(request.Id, cancellationToken);
      }

      private async Task<object> HandleByIdAsync(string? payload, CancellationToken cancellationToken)
      {
         var request = DeserializeRequired<DeleteProductRequest>(payload);
         if (request.Id <= 0)
         {
            throw MarketRpcException.BadRequest("Payload invalido", new[] { "O id do produto deve ser maior que zero." });
         }

         return await _marketService.GetProductByIdAsync(request.Id, cancellationToken);
      }

      private async Task<object> HandleUpdateAsync(string? payload, CancellationToken cancellationToken)
      {
         var request = DeserializeRequired<UpdateProductRequest>(payload);
         if (request.Id <= 0)
         {
            throw MarketRpcException.BadRequest("Payload invalido", new[] { "O id do produto deve ser maior que zero." });
         }

         if (request.Product == null)
         {
            throw MarketRpcException.BadRequest("Payload invalido", new[] { "Os dados do produto sao obrigatorios." });
         }

         Validate(request.Product);

         return await _marketService.UpdateProductAsync(request.Id, request.Product, cancellationToken);
      }

      private static T DeserializeAndValidate<T>(string? payload) where T : class, new()
      {
         var model = DeserializeRequired<T>(payload);
         Validate(model);
         return model;
      }

      private static T DeserializeRequired<T>(string? payload)
      {
         if (string.IsNullOrWhiteSpace(payload))
         {
            throw MarketRpcException.BadRequest("Payload invalido", new[] { "O payload da mensagem e obrigatorio." });
         }

         try
         {
            var model = JsonSerializer.Deserialize<T>(payload, MarketJson.SerializerOptions);
            if (model == null)
            {
               throw MarketRpcException.BadRequest("Payload invalido", new[] { "Nao foi possivel interpretar o payload enviado." });
            }

            return model;
         }
         catch (JsonException)
         {
            throw MarketRpcException.BadRequest("Payload invalido", new[] { "O payload enviado nao possui um JSON valido." });
         }
      }

      private static void Validate<T>(T model)
      {
         var validationResults = new List<ValidationResult>();
         var isValid = Validator.TryValidateObject(
            model!,
            new ValidationContext(model!),
            validationResults,
            validateAllProperties: true);

         if (isValid)
         {
            return;
         }

         var details = validationResults
            .Select(result => result.ErrorMessage)
            .Where(message => !string.IsNullOrWhiteSpace(message))
            .ToArray();

         throw MarketRpcException.BadRequest("Payload invalido", details);
      }

      private sealed class DeleteProductRequest
      {
         public int Id { get; set; }
      }

      private sealed class UpdateProductRequest
      {
         public int Id { get; set; }

         public ProductUpdateDto? Product { get; set; }
      }
   }
}