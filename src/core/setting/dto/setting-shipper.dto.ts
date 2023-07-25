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
  expeditions: string[];

  @ApiProperty({
    example: {
      name: 'Manger Care',
      phone_number: '0812345678',
    },
  })
  @IsNotEmpty()
  consigner: {
    name: string;
    phone_number: string;
  };

  @ApiProperty({
    example: {
      address: 'Jalan Airlangga no 72',
      direction: 'Dekat toko merah',
      lat: '-7.272379',
      lng: '112.758414',
      area_id: 30028,
      area_name: 'Airlangga',
      city_id: 142,
      city_name: 'Surabaya',
      country_id: 228,
      country_name: 'INDONESIA',
      postcode: '60286',
      province_id: 11,
      province_name: 'Jawa Timur',
      suburb_id: 2558,
      suburb_name: 'Gubeng',
    },
  })
  @IsNotEmpty()
  origin: {
    address: string;
    direction: string;
    lat: string;
    lng: string;
    area_id: number;
    area_name: string;
    city_id: number;
    city_name: string;
    country_id: number;
    country_name: string;
    postcode: string;
    province_id: number;
    province_name: string;
    suburb_id: number;
    suburb_name: string;
  };
}
