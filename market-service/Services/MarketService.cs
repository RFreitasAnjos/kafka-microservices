using MarketService.Common;
using MarketService.DTO;
using MarketService.Entities;
using MarketService.Interface;

namespace MarketService.Service
{
    public class MarketService : IMarketService
    {
        private readonly IMarketRepository _marketRepository;

        public MarketService(IMarketRepository marketRepository)
        {
            _marketRepository = marketRepository;
        }

        public async Task<IReadOnlyCollection<ProductDto>> GetProductsAsync(CancellationToken cancellationToken = default)
        {
            var products = await _marketRepository.GetAllAsync(cancellationToken);
            return products.Select(MapToDto).ToArray();
        }

        public async Task<ProductDto> GetProductByIdAsync(int id, CancellationToken cancellationToken = default)
        {
            var product = await _marketRepository.GetByIdAsync(id, cancellationToken);
            if (product == null)
            {
                throw MarketRpcException.NotFound("Produto nao encontrado");
            }

            return MapToDto(product);
        }

        public async Task<ProductDto> CreateProductAsync(ProductCreateDto product, CancellationToken cancellationToken = default)
        {
            var createdProduct = await _marketRepository.AddAsync(
                new Product
                {
                    Name = product.Name.Trim(),
                    Description = product.Description.Trim(),
                    Price = product.Price,
                },
                cancellationToken);

            return MapToDto(createdProduct);
        }

        public async Task<ProductDto> UpdateProductAsync(int id, ProductUpdateDto product, CancellationToken cancellationToken = default)
        {
            var existingProduct = await _marketRepository.GetByIdAsync(id, cancellationToken);
            if (existingProduct == null)
            {
                throw MarketRpcException.NotFound("Produto nao encontrado");
            }

            existingProduct.Name = product.Name;
            existingProduct.Description = product.Description;
            existingProduct.Price = product.Price;

            var updatedProduct = await _marketRepository.UpdateAsync(existingProduct, cancellationToken);
            return MapToDto(updatedProduct);
        }

        public async Task<object> DeleteProductAsync(int id, CancellationToken cancellationToken = default)
        {
            var product = await _marketRepository.GetByIdAsync(id, cancellationToken);
            if (product == null)
            {
                throw MarketRpcException.NotFound("Produto nao encontrado");
            }

            await _marketRepository.DeleteAsync(product, cancellationToken);

            return new { Message = "Produto removido com sucesso" };
        }

        private static ProductDto MapToDto(Product product)
        {
            return new ProductDto
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                Price = product.Price,
            };
        }
    }
}