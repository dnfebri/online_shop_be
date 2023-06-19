import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateAddressDto {
  @ApiProperty({ example: 'Kontrakan' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'Jhon' })
  @IsNotEmpty()
  receiver: string;

  @ApiProperty({ example: '08123456789' })
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 482 })
  @IsNotEmpty()
  area_id: number;

  @ApiProperty({ example: 'Jalan Kenangan nomor 2' })
  @IsNotEmpty()
  address: string;

  @ApiProperty({ example: 'Dekat Pasar' })
  @IsNotEmpty()
  direction: string;

  @ApiProperty({ example: '-6.123123123' })
  @IsNotEmpty()
  lat: string;

  @ApiProperty({ example: '104.12312312' })
  @IsNotEmpty()
  lng: string;

  @ApiProperty({ default: false, readOnly: true })
  is_default: boolean;
}
