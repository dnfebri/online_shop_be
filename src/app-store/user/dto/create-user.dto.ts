import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

import { IsEmail, IsNotEmpty, MinLength, Validate } from 'class-validator';

import { IsNotExist } from 'src/shared/validators/is-not-exists.validator';
import { lowerCaseTransformer } from 'src/shared/transformers/lower-case.transformer';
import { UserStatus } from 'src/enums';

export class CreateUserDto {
  @ApiProperty({ example: 'Jhon Doe' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: '08123456789' })
  @IsNotEmpty()
  @Validate(IsNotExist, ['User'], {
    message: 'phoneAlreadyExists',
  })
  phone: string;

  @ApiProperty({ example: 'test@example.com' })
  @Transform(lowerCaseTransformer)
  @Validate(IsNotExist, ['User'], {
    message: 'emailAlreadyExists',
  })
  @IsEmail()
  email: string | null;

  @ApiProperty()
  @MinLength(6)
  password?: string;

  @ApiProperty({ example: 'R4X68O5NMR' })
  referral_code?: string;

  provider?: string;

  social_id?: string | null;

  hash?: string | null;

  status?: UserStatus;
}
