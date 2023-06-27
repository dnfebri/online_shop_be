import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreateCheckoutDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  payment_id: number;

  @ApiProperty({ example: 1 })
  @IsOptional()
  expedition_id?: number;
}
