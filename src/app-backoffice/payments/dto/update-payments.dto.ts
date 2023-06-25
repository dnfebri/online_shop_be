import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsNotEmpty } from 'class-validator';
import { PaymentProvider } from 'src/enums';

export class UpdatePaymentDto {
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

  @ApiProperty({ example: false })
  @IsBoolean()
  @Type(() => Boolean)
  is_active: boolean;
}
