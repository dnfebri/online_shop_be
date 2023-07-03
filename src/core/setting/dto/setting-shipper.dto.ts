import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class SettingShipperDto {
  @ApiProperty({
    example: '4X08oqQmkDkd3c2e0Cov4AWX5tiYb6muHx7FFktfhMsDmqUNZEcW0ZWn2jZA8dv3',
  })
  @IsNotEmpty()
  'x-api-key': string;

  @ApiProperty({
    example: ['instant', 'regular', 'express', 'same-day'],
  })
  @IsNotEmpty()
  expeditions: object;

  @ApiProperty({
    example: {
      name: 'Manger Care',
      phone_number: '0812345678',
    },
  })
  @IsNotEmpty()
  consigner: object;

  @ApiProperty({
    example: {
      area_id: 4711,
      lat: '-6.2195686',
      lng: '106.8325872',
      suburb_id: 482,
    },
  })
  @IsNotEmpty()
  origin: object;
}
