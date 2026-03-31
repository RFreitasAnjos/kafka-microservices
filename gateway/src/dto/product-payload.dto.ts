import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsPositive, IsString, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ProductPayloadDto {
  @ApiProperty({
    example: 'Caderno de Calculo II',
    description: 'Nome do produto do market',
    minLength: 3,
    maxLength: 120,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(120)
  name: string;

  @ApiProperty({
    example: 'Material com exercicios resolvidos, resumo teorico e lista complementar.',
    description: 'Descricao do produto do market',
    minLength: 3,
    maxLength: 500,
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(500)
  description: string;

  @ApiProperty({
    example: 49.9,
    description: 'Preco do produto com ate duas casas decimais',
    minimum: 0.01,
  })
  @Type(() => Number)
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  price: number;
}