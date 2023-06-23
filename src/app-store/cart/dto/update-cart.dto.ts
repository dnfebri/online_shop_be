import { ApiProperty } from '@nestjs/swagger';

export class UpdateCartDto {
  
  @ApiProperty({ example: 2 })
  qty: number;

  @ApiProperty({ example: 'Tolong packing yang rapi' })
  note: string;
}
