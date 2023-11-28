import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateBrandDto {
  @ApiProperty({
    example: 'mangercare',
    required: true,
  })
  @IsNotEmpty()
  name: string;
}
