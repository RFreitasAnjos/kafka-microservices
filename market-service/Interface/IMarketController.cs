namespace MarketService.Interface
{
   public interface IMarketController
   {
   Task<object?> HandleAsync(string topic, string? payload, CancellationToken cancellationToken = default);
   }
}