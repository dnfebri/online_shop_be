import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { OrderStatus } from 'src/app-store/order/status.enum';

export class UpdateOrderDto {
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

  @ApiProperty({ example: 'prepare' })
  @IsNotEmpty()
  status: OrderStatus;
}
