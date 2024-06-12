import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreatePurchaseDto {
  @ApiProperty({ example: 'Jhone Dhow', required: true })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '0889912345', required: true })
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: false, required: false })
  @IsNotEmpty()
  use_insurance: boolean;

  @ApiProperty({ example: 14, required: true })
  @IsNotEmpty()
  payment_id: number;

  @ApiProperty({
    example: [
      { productId: 2, qty: 1 },
      { productId: 3, qty: 2 },
    ],
    required: true,
  })
  @IsNotEmpty()
  buy_products: { productId: number; qty: number }[];
}
