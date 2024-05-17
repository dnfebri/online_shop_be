import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreateCartDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  product_id: number;

  @ApiProperty({ example: 1 })
  @IsOptional()
  variant_id?: number;

  @ApiProperty({ example: 1 })
  @IsOptional()
  flash_sale_id?: number;

  @ApiProperty({ example: 2 })
  @IsNotEmpty()
  qty: number;
}
