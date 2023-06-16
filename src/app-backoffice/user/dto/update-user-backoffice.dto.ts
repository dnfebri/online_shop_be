import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

import { IsEmail, IsNotEmpty, MinLength, Validate } from 'class-validator';
import { lowerCaseTransformer } from 'src/shared/transformers/lower-case.transformer';

export class UpdateUserBackofficeDto {
  @ApiProperty({ example: 'Jhon Doe' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '08123456789' })
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 'test@example.com' })
  @Transform(lowerCaseTransformer)
  @IsEmail()
  email: string;
}
