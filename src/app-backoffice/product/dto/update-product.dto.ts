import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateProductDto {
  @ApiProperty({ example: 'string' })
  @IsNotEmpty()
  category_id: string;

  @ApiProperty({ example: 'string' })
  @IsNotEmpty()
  seller_id: string;

  @ApiProperty({ example: 'Carburator Cleaner' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 69000 })
  @IsNotEmpty()
  price: number;

  @ApiProperty({ example: 69 })
  @IsNotEmpty()
  stock: number;

  @ApiProperty({ example: 'acive' })
  @IsNotEmpty()
  status: string;
}
