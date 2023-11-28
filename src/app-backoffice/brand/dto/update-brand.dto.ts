import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateBrandDto {
  @ApiProperty({
    example: 'mangercare',
    required: true,
  })
  @IsNotEmpty()
  name: string;
}
