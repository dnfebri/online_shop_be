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

  @ApiProperty({ example: 4711 })
  @IsNotEmpty()
  area_id: number;

  @ApiProperty({ example: 'Jalan Kenangan nomor 2' })
  @IsNotEmpty()
  address: string;

  @ApiProperty({ example: 'Dekat Pasar' })
  @IsNotEmpty()
  direction: string;

  @ApiProperty({ example: '-6.2195686' })
  @IsNotEmpty()
  lat: string;

  @ApiProperty({ example: '106.8325872' })
  @IsNotEmpty()
  lng: string;
}
