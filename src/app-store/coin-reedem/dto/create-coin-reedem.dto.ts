import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateCoinReedemDto {
  @ApiProperty({ example: 1 })
  @IsNotEmpty()
  coin_reward_id: number;
}
