import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreateWdigetTopAffiliateDTO {
  @ApiProperty()
  @IsNotEmpty()
  season: number;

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

  @ApiProperty()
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
