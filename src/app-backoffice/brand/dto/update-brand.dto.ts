import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateBrandDto {
  @ApiProperty({
    example: 'mangercare',
    required: true,
  })
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'magnercare.com',
    required: true,
  })
  @IsNotEmpty()
  url: string;

  @ApiProperty({
    example: [8, 5, 4, 2, 1],
    required: true,
  })
  @IsNotEmpty()
  reward: string[];

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  @IsOptional()
  @Type(() => Buffer)
  img?: Express.Multer.File;
}
