import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { ShipperRateType } from 'src/vendor/shipper/shipper.enum';

export class PricingCheckoutGuestDto {
  @ApiProperty({ example: '08123456790' })
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  address_id: number;

  @ApiProperty({ example: ShipperRateType.REGULER })
  @IsNotEmpty()
  expedition_type: ShipperRateType;
}
