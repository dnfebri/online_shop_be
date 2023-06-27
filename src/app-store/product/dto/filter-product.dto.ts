import { ApiProperty } from '@nestjs/swagger';
import { IsOptional } from 'class-validator';

export class FilterProductDto {
  @ApiProperty({ example: 'Stracth Wax', nullable: true })
  @IsOptional()
  search: string;

  @ApiProperty({ example: 1, nullable: true })
  @IsOptional()
  ct: number;

  @ApiProperty({ example: 1, nullable: true })
  @IsOptional()
  ob: number;

  @ApiProperty({ example: 100000, nullable: true })
  @IsOptional()
  pmin: number;

  @ApiProperty({ example: 500000, nullable: true })
  @IsOptional()
  pmax: number;

  @ApiProperty({ example: 1, nullable: true })
  @IsOptional()
  page: number;

  @ApiProperty({ example: 10, nullable: true })
  @IsOptional()
  limit: number;
}
