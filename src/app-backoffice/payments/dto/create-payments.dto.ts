import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { PaymentProvider } from 'src/enums';

export class CreatePaymentDto {
  @ApiProperty({ example: 'Dana' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'xendit' })
  @IsNotEmpty()
  provider: PaymentProvider;

  @ApiProperty({ example: '6969' })
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 6969 })
  @IsNotEmpty()
  fee: number;

  @ApiProperty({ example: 6969 })
  @IsNotEmpty()
  fee_percentage: number;

  @ApiProperty({ example: 6969 })
  @IsNotEmpty()
  min_amount: number;

  @ApiProperty({ example: 6969 })
  @IsNotEmpty()
  max_amount: number;
}
