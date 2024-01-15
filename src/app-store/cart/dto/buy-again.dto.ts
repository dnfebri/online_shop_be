import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class BuyAgainDTO {
  @ApiProperty()
  @IsNotEmpty()
  product_list: Record<string, string>;
}
