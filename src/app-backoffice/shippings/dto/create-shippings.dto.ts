import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateShippingDto {
  @ApiProperty({ example: 'JNE REGULAR' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'JNE-REG' })
  @IsNotEmpty()
  provider: string;

  @ApiProperty({ example: '6969' })
  @IsNotEmpty()
  code: string;
}
