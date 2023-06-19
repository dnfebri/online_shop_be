import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateCategoryDto {
  @ApiProperty({
    example: 'Car',
  })
  @IsNotEmpty()
  name: string;
}
