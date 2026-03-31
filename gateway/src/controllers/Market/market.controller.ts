import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { MarketService } from '../../services/market/market.service';
import { ProductPayloadDto } from '../../dto/product-payload.dto';
import { ApiBody, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiTags('products')
@Controller('products')
export class MarketController {
  constructor(private readonly marketService: MarketService) {}

  @ApiOperation({ summary: 'Lista todos os produtos do market' })
  @ApiResponse({ status: 200, description: 'Lista de produtos retornada com sucesso.' })
  @Get()
  findAll() {
    return this.marketService.findAllProducts();
  }

  @ApiOperation({ summary: 'Cria um novo produto no market' })
  @ApiBody({
    type: ProductPayloadDto,
    description: 'Payload JSON enviado ao market-service para criar um produto.',
    examples: {
      produtoAcademico: {
        summary: 'Produto academico',
        value: {
          name: 'Caderno de Calculo II',
          description: 'Material com exercicios resolvidos, resumo teorico e lista complementar.',
          price: 49.9,
        },
      },
      mentoria: {
        summary: 'Servico de mentoria',
        value: {
          name: 'Mentoria de Estatistica',
          description: 'Sessao individual com plano de estudos e resolucao de duvidas.',
          price: 120.0,
        },
      },
    },
  })

  @ApiResponse({ status: 201, description: 'Produto criado com sucesso.' })
  @Post()
  create(@Body() product: ProductPayloadDto) {
    return this.marketService.createProduct(product);
  }

  @ApiResponse({ status: 200, description: 'Produto encontrado e retornado com sucesso.' })
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.marketService.findProductById(id);
  }

  @ApiOperation({ summary: 'Atualiza um produto existente no market' })
  @ApiParam({ name: 'id', example: 1, description: 'Identificador numerico do produto.' })
  @ApiBody({
    type: ProductPayloadDto,
    description: 'Payload JSON enviado ao market-service para atualizar um produto.',
    examples: {
      atualizacaoPreco: {
        summary: 'Atualizacao completa do produto',
        value: {
          name: 'Caderno de Calculo II - Edicao Revisada',
          description: 'Versao revisada com novos exercicios e resolucoes comentadas.',
          price: 59.9,
        },
      },
    },
  })
  
  @ApiResponse({ status: 200, description: 'Produto atualizado com sucesso.' })
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() product: ProductPayloadDto) {
    return this.marketService.updateProduct(id, product);
  }

  @ApiOperation({ summary: 'Remove um produto do market' })
  @ApiParam({ name: 'id', example: 1, description: 'Identificador numerico do produto.' })
  @ApiResponse({ status: 200, description: 'Produto removido com sucesso.' })
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.marketService.removeProduct(id);
  }
}