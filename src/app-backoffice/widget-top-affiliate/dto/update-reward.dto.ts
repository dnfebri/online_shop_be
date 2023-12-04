import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateRewardDTO {
  @ApiProperty()
  @IsNotEmpty()
  no: string;

  @ApiProperty()
  @IsNotEmpty()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  minimum_comition: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  @IsOptional()
  @Type(() => Buffer)
  file?: Express.Multer.File;

  @ApiProperty({
    example: 1,
    required: false,
  })
  @IsOptional()
  index: number;
}
