import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsNotEmpty } from 'class-validator';

export class UpdateWidgetTopAffiliateDTO {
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
  reward: string[];

  @ApiProperty()
  @IsNotEmpty()
  start: Date;

  @ApiProperty()
  @IsNotEmpty()
  end: Date;

  @IsNotEmpty()
  top_ten: string[];
}
