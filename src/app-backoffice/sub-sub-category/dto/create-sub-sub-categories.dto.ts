import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateSubSubCategoryDto {
  @ApiProperty({
    example: 'Car',
  })
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 1,
  })
  @IsNotEmpty()
  sub_category_id: number;
}
