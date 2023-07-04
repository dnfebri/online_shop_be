import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

import { IsEmail, IsNotEmpty } from 'class-validator';
import { lowerCaseTransformer } from 'src/shared/transformers/lower-case.transformer';
import { UserStatus } from 'src/enums';

export class CreateUserDto {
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

  @ApiProperty({ enum: UserStatus, example: UserStatus.ACTIVE })
  @IsNotEmpty()
  status: UserStatus;
}
