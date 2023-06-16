import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class CreateAdminDto {
  @ApiProperty({ example: 'Tegar Saputra' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'string' })
  @IsNotEmpty()
  role_id: string;

  @ApiProperty({ example: 'tegar@bbiz.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'string | min6' })
  @IsNotEmpty()
  @MinLength(6)
  password: string;
}
