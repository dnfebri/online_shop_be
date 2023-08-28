import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateProductStatusDto {
  @ApiProperty({ example: false, required: true })
  @IsNotEmpty()
  is_active: boolean;
}
