import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsNumber, IsOptional, Min } from 'class-validator';

export class UpdateProductVariantDto {
  product_id: number;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  @IsOptional()
  @Type(() => Buffer)
  img?: Express.Multer.File;

  @ApiProperty({ example: 'Carburator Cleaner', required: true })
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'MG-P-001',
    required: false,
  })
  @IsOptional()
  sku: string;

  @ApiProperty({
    example: 10,
    minimum: 1,
    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  @Min(1, { message: 'Minimum stock is 1' })
  stock: number;

  @ApiProperty({
    example: 75000,
    required: true,
  })
  @IsNotEmpty()
  @IsNumber()
  @Type(() => Number)
  price: number;

  @ApiProperty({
    example: 500,
    required: true,
  })
  @IsNotEmpty()
  weight: number;

  @ApiProperty({
    example: 5,
    required: true,
  })
  @IsNotEmpty()
  height: number;

  @ApiProperty({
    example: 5,
    required: true,
  })
  @IsNotEmpty()
  length: number;

  @ApiProperty({
    example: 5,
    required: true,
  })
  @IsNotEmpty()
  width: number;

  @ApiProperty({
    example: [8, 5, 4, 2, 1],
    required: true,
  })
  @IsNotEmpty()
  reward: number[];
}
