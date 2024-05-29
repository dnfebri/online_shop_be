import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreateCheckoutGuestDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  address_id: number;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  payment_id: number;

  @ApiProperty({
    example: 'regular:15150000240024001',
  })
  @IsNotEmpty()
  courier_hash: string;

  @ApiProperty({ example: false })
  @IsNotEmpty()
  use_insurance: boolean;

  @ApiProperty({ example: '+628123123456' })
  phone_number?: string;

  @ApiProperty({ example: 'Note' })
  @IsOptional()
  shipping_note?: string;
}
