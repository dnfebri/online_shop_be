import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateCoinRewardCategoryDTO {
  @ApiProperty({
    example: 'Kupon',
    required: true,
  })
  @IsNotEmpty()
  name: string;
}
