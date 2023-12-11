import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateBroadcastDto {
  @ApiProperty({
    example: 'ggwp',
    required: true,
  })
  @IsNotEmpty()
  message: string;
}
