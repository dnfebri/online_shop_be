import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreateWdigetTopAffiliateDTO {
  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
  })
  @Type(() => Buffer)
  file?: Express.Multer.File;

  @ApiProperty()
  @IsNotEmpty()
  season: number;

  @ApiProperty()
  @IsNotEmpty()
  margin_level_comition: number;

  @ApiProperty({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    required: false,
  })
  @Type(() => Array<Buffer>)
  imgs?: Express.Multer.File[];

  @ApiProperty({
    example: {
      no: '1',
      name: 'Aura Kasih',
    },
  })
  @IsNotEmpty()
  reward: any[];

  @ApiProperty()
  @IsNotEmpty()
  start: Date;

  @ApiProperty()
  @IsNotEmpty()
  end: Date;

  @IsOptional()
  top_ten: string[];
}
