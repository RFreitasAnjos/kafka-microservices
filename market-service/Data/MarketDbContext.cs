using MarketService.Entities;
using Microsoft.EntityFrameworkCore;

namespace MarketService.Data
{
      public class MarketDbContext : DbContext
      {
            public MarketDbContext(DbContextOptions<MarketDbContext> options) : base(options)
            {
            }

            public DbSet<Product> Products { get; set; } = null!;

            protected override void OnModelCreating(ModelBuilder modelBuilder)
            {
                  modelBuilder.Entity<Product>(entity =>
                  {
                        entity.ToTable("products");
                        entity.HasKey(product => product.Id);
                        entity.Property(product => product.Name).HasMaxLength(120).IsRequired();
                        entity.Property(product => product.Description).HasMaxLength(500).IsRequired();
                        entity.Property(product => product.Price).HasColumnType("decimal(10,2)").IsRequired();
                  });
            }
      }
}