import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class SettingShipperDto {
  @ApiProperty({
    example: '4X08oqQmkDkd3c2e0Cov4AWX5tiYb6muHx7FFktfhMsDmqUNZEcW0ZWn2jZA8dv3',
  })
  @IsNotEmpty()
  'x-api-key': string;
}
