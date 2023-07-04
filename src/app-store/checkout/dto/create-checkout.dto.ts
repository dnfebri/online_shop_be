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
      '8c81f1ac2520163e2a72ea213bffc9c4:5fc90ad6d45805e75b723169b4893204b9460657514c7d9c382a080832be1b5cc76eb4f74df9b3f96eab4811f6546c94c406b63759a90aa4db171c730f6ab37d008b9c2042fc411aef3f46ee455ea6ca6268cda267e623ab2603e3e3dbafd45c24f5edda97b274949b6255d65c81116cf981320549833d640d1912820a4b720bcd91c906b3577f64024f46deca2202601a8b487ce41e1077702f57c2f13b0a0e',
  })
  @IsNotEmpty()
  courier_hash: string;

  @ApiProperty({ example: false })
  @IsNotEmpty()
  use_insurance: boolean;
}
