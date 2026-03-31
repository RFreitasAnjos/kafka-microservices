using System.ComponentModel.DataAnnotations;

namespace MarketService.DTO
{
    public class ProductCreateDto
    {
        [Required(ErrorMessage = "O nome do produto e obrigatorio.")]
        [StringLength(120, MinimumLength = 3, ErrorMessage = "O nome do produto deve ter entre 3 e 120 caracteres.")]
        public string Name { get; set; } = string.Empty;

        [Required(ErrorMessage = "A descricao do produto e obrigatoria.")]
        [StringLength(500, MinimumLength = 3, ErrorMessage = "A descricao do produto deve ter entre 3 e 500 caracteres.")]
        public string Description { get; set; } = string.Empty;

        [Range(typeof(decimal), "0.01", "79228162514264337593543950335", ErrorMessage = "O preco do produto deve ser maior que zero.")]
        public decimal Price { get; set; }
    }
}
