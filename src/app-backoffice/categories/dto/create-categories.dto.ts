import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';
import { Category } from 'src/entities/category.entity';

export class CreateCategoryDto {
  @ApiProperty({
    example: 'Shampoo',
  })
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 2,
  })
  @IsOptional()
  parent_id: number;

  parent?: Category;
}
