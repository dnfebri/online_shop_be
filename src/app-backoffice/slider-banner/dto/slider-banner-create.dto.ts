import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreateSliderBannerDTO {
  @ApiProperty({ example: 'Banner Satu' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'https://pornhub.com', required: false })
  @IsOptional()
  link?: string;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  @Type(() => Buffer)
  img?: Express.Multer.File;
}
