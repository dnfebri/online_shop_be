import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateRewardByCategoryDto {
  @ApiProperty({
    example: [
      10, 5, 3, 2, 1, 0.2, 0.2, 0.2, 0.2, 0.2, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1,
      0.1, 0.1, 0.1, 0.1,
    ],
    required: true,
  })
  @IsNotEmpty()
  reward: number[];
}
