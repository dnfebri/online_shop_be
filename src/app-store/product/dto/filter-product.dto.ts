import { ApiProperty } from '@nestjs/swagger';

export class FilterProductDto {
  @ApiProperty({ example: 'shampo mobil', nullable: true })
  search?: string;

  @ApiProperty({ example: 1, nullable: true })
  ct?: number;

  @ApiProperty({ example: 1, nullable: true })
  ob?: number;

  @ApiProperty({ example: 100000, nullable: true })
  pmin?: number;

  @ApiProperty({ example: 500000, nullable: true })
  pmax?: number;
}
