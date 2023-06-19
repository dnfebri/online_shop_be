import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty } from 'class-validator';

export class UpdateAdminDto {
  @ApiProperty({ example: 'Tegar Saputra' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'tegar@bbiz.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'string' })
  @IsNotEmpty()
  role_id: string;
}
