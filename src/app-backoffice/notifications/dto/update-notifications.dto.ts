import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateNotificationsDto {
  @ApiProperty({ example: 'register' })
  @IsNotEmpty()
  key: string;

  @ApiProperty({ example: 'There is new User Registered' })
  @IsNotEmpty()
  template: string;
}
