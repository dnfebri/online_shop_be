import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateSubCategoryDto {
  @ApiProperty({
    example: 'Car',
  })
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 1,
  })
  @IsNotEmpty()
  category_id: number;
}
