import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class UpdateUserDto {
  @ApiProperty({
    example: 'COK',
    required: false,
  })
  @IsOptional()
  name?: string;

  @ApiProperty({
    example: '08969696969',
    required: false,
  })
  @IsOptional()
  phone?: string;

  @ApiProperty({
    example: 'COK',
    required: false,
  })
  @IsOptional()
  referral_code?: string;
}
