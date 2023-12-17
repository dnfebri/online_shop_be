import { ApiProperty } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsNotEmpty } from 'class-validator';
import { CoinEventType } from 'src/enums/coin.enum';

export class UpdateCoinEventDTO {
  @ApiProperty({
    example: 1000000,
    required: true,
  })
  @IsNotEmpty()
  minimum_checkout: number;

  @ApiProperty({
    example: 'checkout',
    required: true,
  })
  @IsNotEmpty()
  type: CoinEventType;

  @ApiProperty()
  @IsNotEmpty()
  coin_level: string[];

  @ApiProperty({
    example: 1,
  })
  @IsNotEmpty()
  margin_level: number;

  @ApiProperty({
    example: 1,
  })
  @IsNotEmpty()
  coin_setting_id: number;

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
  isReferralOnly: boolean;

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
