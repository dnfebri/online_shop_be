import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateAdminDto {
  @ApiProperty({ example: 'Tegar Saputra' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'tegar@bbiz.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({ example: 'secret' })
  @IsOptional()
  password?: string;

  @ApiProperty({ example: 1 })
  @IsOptional()
  role_id: number;
}
