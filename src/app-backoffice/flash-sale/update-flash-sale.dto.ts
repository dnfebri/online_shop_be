import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateFlashSaleDTO {
  @ApiProperty()
  @IsNotEmpty()
  start: Date;

  @ApiProperty()
  @IsNotEmpty()
  end: Date;

  @ApiProperty()
  @IsNotEmpty()
  price: number;

  @ApiProperty()
  @IsNotEmpty()
  discount: number;

  @ApiProperty()
  @IsNotEmpty()
  discount_price: number;

  @ApiProperty()
  @IsNotEmpty()
  margin_stock: number;

  @ApiProperty()
  @IsNotEmpty()
  product_id: number;
}
