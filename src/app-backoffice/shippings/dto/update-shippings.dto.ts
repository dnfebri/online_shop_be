import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateShippingDto {
  @ApiProperty({ example: 'JNE REGULER' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'JNE-REG' })
  @IsNotEmpty()
  provider: string;

  @ApiProperty({ example: '6969' })
  @IsNotEmpty()
  code: string;

  @ApiProperty({ example: 'active' })
  @IsNotEmpty()
  is_active: string;
}
