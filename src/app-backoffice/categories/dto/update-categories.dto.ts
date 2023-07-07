import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateCategoryDto {
  @ApiProperty({
    example: 'Car',
  })
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 1,
  })
  @IsOptional()
  parent_id: number;
}
