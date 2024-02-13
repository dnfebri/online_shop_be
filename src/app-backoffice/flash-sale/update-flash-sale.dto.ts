import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';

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

  @ApiProperty({ nullable: true })
  @IsOptional()
  discount_flat: number;

  @ApiProperty({ nullable: true })
  @IsOptional()
  discount_percent: number;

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
