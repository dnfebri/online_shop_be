import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreateCoinSettingsDto {
  @ApiProperty({ example: 2 })
  @IsNotEmpty()
  margin_level: number;

  @ApiProperty({ example: 'TNC Example' })
  @IsNotEmpty()
  term_and_condition: string;

  @ApiProperty({ example: false })
  @IsNotEmpty()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  isCheckoutCalculation: boolean;

  @ApiProperty({ example: false })
  @IsNotEmpty()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  isBundlingCalculate: boolean;

  @ApiProperty({ example: false })
  @IsNotEmpty()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  isReferralOnly: boolean;

  // @ApiProperty()
  // @IsNotEmpty()
  // expired_at: Date;

  @ApiProperty({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    required: false,
  })
  @Type(() => Array<Buffer>)
  thumbnails?: Express.Multer.File[];

  @ApiProperty({
    type: 'array',
    items: {
      type: 'string',
      format: 'binary',
    },
    required: false,
  })
  @Type(() => Array<Buffer>)
  banners?: Express.Multer.File[];

  @ApiProperty()
  @IsOptional()
  @Type(() => Array<Buffer>)
  reward: any[];
}
