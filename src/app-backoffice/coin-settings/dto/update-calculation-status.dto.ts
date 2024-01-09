import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsNotEmpty } from 'class-validator';
import { CoinEventType } from 'src/enums/coin.enum';

export class UpdateCalculationStatusCoinSettingDto {
  @ApiProperty()
  @IsNotEmpty()
  calculation_type: CoinEventType;

  @ApiProperty()
  @IsNotEmpty()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  status: boolean;
}
