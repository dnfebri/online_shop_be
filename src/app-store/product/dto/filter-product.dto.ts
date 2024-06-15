import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class FilterProductDto {
  @ApiProperty({ example: 'Stracth Wax', required: false })
  @IsOptional()
  search: string;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  category_id: number;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  sub_category_id: number;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  sub_sub_category_id: number;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  brand: number;

  @ApiProperty({ example: 'ASC | DESC', required: false })
  @IsOptional()
  ob: string;

  @ApiProperty({ example: 100000, required: false })
  @IsOptional()
  pmin: number;

  @ApiProperty({ example: 500000, required: false })
  @IsOptional()
  pmax: number;

  @ApiProperty({ example: 1, required: false })
  @IsOptional()
  page: number;

  @ApiProperty({ example: 10, required: false })
  @IsOptional()
  limit: number;
}
