import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class UpdateCartDto {
  @ApiProperty({ example: 2 })
  @IsOptional()
  qty: number;

  @ApiProperty({ example: 'Tolong packing yang rapi' })
  @IsOptional()
  note: string;

  @ApiProperty({ example: false })
  @IsOptional()
  is_checked: string;
}
