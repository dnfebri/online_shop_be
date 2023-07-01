import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateCheckoutDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  address_id: number;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  payment_id: number;

  @ApiProperty({
    example:
      '1edf701ad0b9e6bd2679015d05d48cd6:fbcde847cc76265f7ef25c2dc60e1f92a9d525e08cdfc2eb34adc97bd97f3e530aa59e357f092b76cf58a37161aa6fc9cf6f9a6696cf30f21a8a72de1c9d14aa29ae2d9c31af9ffee5ee52b1d915c8d19b3414540c881f68179e49e55c94b94c1053040013bd5ab8f0b41c6c37d423ff2ab2db7396ac2f17ee7e17126a93f6ba',
  })
  @IsNotEmpty()
  courier_hash: string;

  @ApiProperty({ example: false })
  @IsNotEmpty()
  use_insurance: boolean;
}
