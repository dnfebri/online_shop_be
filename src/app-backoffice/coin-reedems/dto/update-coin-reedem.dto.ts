import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { CoinReedemStatus } from 'src/enums/coin-reedem.enum';

export class UpdateCoinReedemDTO {
  @ApiProperty({
    example: CoinReedemStatus.COMPLETE,
    required: true,
  })
  @IsNotEmpty()
  status: CoinReedemStatus;
}
