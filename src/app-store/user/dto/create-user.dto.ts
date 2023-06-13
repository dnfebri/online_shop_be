import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

import { IsEmail, IsNotEmpty, MinLength, Validate } from 'class-validator';

import { IsNotExist } from 'src/shared/utils/validators/is-not-exists.validator';
import { lowerCaseTransformer } from 'src/shared/utils/transformers/lower-case.transformer';
import { UserStatus } from '../status.enum';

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

  provider?: string;

  socialId?: string | null;

  hash?: string | null;

  status?: UserStatus;
}
