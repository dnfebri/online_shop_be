import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class UpdateCoinRewardsDTO {
  @ApiProperty({
    example: 'Jalan Kaki',
    required: true,
  })
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 1,
    required: true,
  })
  @IsNotEmpty()
  minimum_coin: string;

  @ApiProperty({
    type: 'text',
    example: 'Description',
    required: true,
  })
  @IsNotEmpty()
  descriptions: string;

  @ApiProperty({
    type: 'text',
    example: 'Term and Condition example',
    required: false,
  })
  @IsOptional()
  term_and_condition?: string;

  @ApiProperty({
    required: false,
  })
  @IsOptional()
  expired_at: Date;

  @ApiProperty({
    example: true,
    required: true,
  })
  @IsNotEmpty()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  is_active: boolean;

  @ApiProperty({
    example: 1,
    required: true,
  })
  @IsNotEmpty()
  coin_reward_category_id: number;

  @ApiProperty({
    type: 'string',
    items: {
      type: 'string',
      format: 'binary',
    },
    required: false,
  })
  @Type(() => Array<Buffer>)
  thumbnails?: Express.Multer.File;

  @ApiProperty({
    type: 'string',
    items: {
      type: 'string',
      format: 'binary',
    },
    required: false,
  })
  @Type(() => Array<Buffer>)
  banners?: Express.Multer.File;
}
