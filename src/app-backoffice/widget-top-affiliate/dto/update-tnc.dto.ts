import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateTNCDTO {
  @ApiProperty()
  @IsNotEmpty()
  tnc: string;
}
