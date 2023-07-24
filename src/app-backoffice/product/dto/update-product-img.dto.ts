import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateProductImgDto {
  @ApiProperty({
    example: 'update',
  })
  @IsNotEmpty()
  action: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  @Type(() => Buffer)
  img?: Express.Multer.File;

  @ApiProperty({
    example: 1,
    required: false,
  })
  @IsOptional()
  index: number;
}
