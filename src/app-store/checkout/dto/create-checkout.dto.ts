import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { ShipperRateType } from 'src/vendor/shipper/shipper.enum';

export class CreateCheckoutDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  address_id: number;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  payment_id: number;

  @ApiProperty({ example: ShipperRateType.REGULER })
  @IsNotEmpty()
  expedition_type: ShipperRateType;

  @ApiProperty({ example: '1' })
  @IsNotEmpty()
  expedition_courier: string;
}
