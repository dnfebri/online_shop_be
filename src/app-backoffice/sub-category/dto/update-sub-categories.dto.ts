import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateSubCategoryDto {
  @ApiProperty({
    example: 'Car',
    required: true,
  })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 1, required: true })
  @IsNotEmpty()
  category_id: number;
}
