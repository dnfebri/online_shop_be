import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateCartDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  product_id: number;

  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  variant_id: number;

  @ApiProperty({ example: 2 })
  @IsNotEmpty()
  qty: number;

  @ApiProperty({ readOnly: true })
  note: string;
}
