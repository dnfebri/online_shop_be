import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsNotEmpty, IsOptional } from 'class-validator';
import { CoinEventType } from 'src/enums/coin.enum';

export class CreateCoinEventDTO {
  @ApiProperty({
    example: 1000000,
    required: false,
  })
  @IsOptional()
  minimum_checkout?: number;

  @ApiProperty({
    // example: 'checkout',
    required: true,
    enum: Object.values(CoinEventType),
  })
  @IsNotEmpty()
  type: CoinEventType;

  @ApiProperty({ required: false })
  @IsOptional()
  coin_level?: string[];

  @ApiProperty({
    example: 1,
  })
  @IsNotEmpty()
  margin_level: number;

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
  is_referral_only: boolean;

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
  is_user_only: boolean;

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
  is_both: boolean;

  @ApiProperty({
    type: 'string',
    format: 'binary',
    required: false,
    // example: 'asset/banner-coin-white.jpeg',
  })
  @Type(() => Buffer)
  banner?: Express.Multer.File;
}
