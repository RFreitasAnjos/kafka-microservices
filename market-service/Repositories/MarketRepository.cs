using MarketService.Data;
using MarketService.Entities;
using MarketService.Interface;
using Microsoft.EntityFrameworkCore;

namespace MarketService.Repositories
{
   public class MarketRepository : IMarketRepository
   {
      private readonly MarketDbContext _context;

      public MarketRepository(MarketDbContext context)
      {
         _context = context;
      }

      public Task<List<Product>> GetAllAsync(CancellationToken cancellationToken = default)
      {
         return _context.Products
            .AsNoTracking()
            .OrderBy(product => product.Id)
            .ToListAsync(cancellationToken);
      }

      public Task<Product?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
      {
         return _context.Products.FirstOrDefaultAsync(product => product.Id == id, cancellationToken);
      }

      public async Task<Product> AddAsync(Product product, CancellationToken cancellationToken = default)
      {
         _context.Products.Add(product);
         await _context.SaveChangesAsync(cancellationToken);
         return product;
      }

      public async Task<Product> UpdateAsync(Product product, CancellationToken cancellationToken = default)
      {
         _context.Products.Update(product);
         await _context.SaveChangesAsync(cancellationToken);
         return product;
      }

      public async Task DeleteAsync(Product product, CancellationToken cancellationToken = default)
      {
         _context.Products.Remove(product);
         await _context.SaveChangesAsync(cancellationToken);
      }
   }
}