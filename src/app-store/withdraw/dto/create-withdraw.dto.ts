import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateWithdrawDto {
  @ApiProperty({ example: 10000 })
  @IsNotEmpty()
  amount: number;

  @ApiProperty({ example: 'secret' })
  @IsNotEmpty()
  password: string;
}
