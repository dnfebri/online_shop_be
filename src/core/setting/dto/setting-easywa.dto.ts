import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class SettingEasywaDto {
  @ApiProperty({ example: 'email@easywa.com' })
  @IsNotEmpty()
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'xxx' })
  @IsNotEmpty()
  'secret-key': string;
}
