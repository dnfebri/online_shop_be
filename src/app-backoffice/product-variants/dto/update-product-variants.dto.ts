import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateProductVariantDto {
  @ApiProperty({ example: 'string' })
  @IsNotEmpty()
  product_id: string;

  @ApiProperty({ example: 'Product Satu' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 69000 })
  @IsNotEmpty()
  price: number;

  @ApiProperty({ example: 6969 })
  @IsNotEmpty()
  stock: number;
}
