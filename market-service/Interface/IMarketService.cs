using MarketService.DTO;

namespace MarketService.Interface
{
    public interface IMarketService
    {
        Task<IReadOnlyCollection<ProductDto>> GetProductsAsync(CancellationToken cancellationToken = default);

        Task<ProductDto> GetProductByIdAsync(int id, CancellationToken cancellationToken = default);

        Task<ProductDto> CreateProductAsync(ProductCreateDto product, CancellationToken cancellationToken = default);

        Task<ProductDto> UpdateProductAsync(int id, ProductUpdateDto product, CancellationToken cancellationToken = default);

        Task<object> DeleteProductAsync(int id, CancellationToken cancellationToken = default);
    }
}