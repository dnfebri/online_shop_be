import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { WithdrawType } from 'src/enums';

export class CreateWithdrawDto {
  @ApiProperty({ example: 10000 })
  @IsNotEmpty()
  amount: number;

  @ApiProperty({ example: WithdrawType.BANK })
  @IsNotEmpty()
  type: WithdrawType;

  @ApiProperty({ example: 'secret' })
  @IsNotEmpty()
  password: string;
}
