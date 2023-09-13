import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateSubSubCategoryDto {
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
