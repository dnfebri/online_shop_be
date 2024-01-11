import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class HowToPayDto {
  @ApiProperty({
    required: true,
  })
  @IsNotEmpty()
  howToPay: object[];
}
