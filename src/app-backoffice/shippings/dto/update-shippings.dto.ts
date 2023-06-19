import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsBoolean, IsNotEmpty } from 'class-validator';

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

  @ApiProperty({ example: false })
  @IsBoolean()
  @Type(() => Boolean)
  is_active: boolean;
}
