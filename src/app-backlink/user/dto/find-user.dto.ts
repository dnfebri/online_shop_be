import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class FindUserDto {
  @ApiProperty({ example: '0812345678' })
  @IsNotEmpty()
  number: string;
}
