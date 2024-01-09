import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty } from 'class-validator';

export class CreateCoinSettingsDto {
  // @ApiProperty({ example: 2 })
  // @IsNotEmpty()
  // margin_level: number;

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
  is_checkout_calculate: boolean;

  @ApiProperty({ example: false })
  @IsNotEmpty()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  is_bundling_calculate: boolean;

  // @ApiProperty({ example: false })
  // @IsNotEmpty()
  // @Transform(({ value }) => {
  //   if (value === 'true') return true;
  //   if (value === 'false') return false;
  //   return value;
  // })
  // is_referral_only: boolean;

  // @ApiProperty({ example: false })
  // @IsNotEmpty()
  // @Transform(({ value }) => {
  //   if (value === 'true') return true;
  //   if (value === 'false') return false;
  //   return value;
  // })
  // is_user_only: boolean;

  // @ApiProperty({ example: false })
  // @IsNotEmpty()
  // @Transform(({ value }) => {
  //   if (value === 'true') return true;
  //   if (value === 'false') return false;
  //   return value;
  // })
  // is_both: boolean;

  @ApiProperty()
  @IsNotEmpty()
  expired_at: Date;
}
