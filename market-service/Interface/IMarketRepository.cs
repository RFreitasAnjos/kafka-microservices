using MarketService.Entities;

namespace MarketService.Interface
{
   public interface IMarketRepository
   {
   Task<List<Product>> GetAllAsync(CancellationToken cancellationToken = default);

   Task<Product?> GetByIdAsync(int id, CancellationToken cancellationToken = default);

   Task<Product> AddAsync(Product product, CancellationToken cancellationToken = default);

   Task<Product> UpdateAsync(Product product, CancellationToken cancellationToken = default);

   Task DeleteAsync(Product product, CancellationToken cancellationToken = default);
   }
}