import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateOrderDto {
  @ApiProperty({ example: 6969 })
  @IsNotEmpty()
  user_id: number;

  @ApiProperty({ example: 'string' })
  @IsNotEmpty()
  invoice: string;

  @ApiProperty({ example: 6969 })
  @IsNotEmpty()
  payment_fee: number;

  @ApiProperty({ example: 6969 })
  @IsNotEmpty()
  shipping_fee: number;

  @ApiProperty({ example: 6969 })
  @IsNotEmpty()
  amount: number;

  @ApiProperty({ example: 6969 })
  @IsNotEmpty()
  total_amount: number;
}
