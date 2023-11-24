import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateUpdateFeaturesDto {
  @ApiProperty()
  @IsNotEmpty()
  start: Date;
  @ApiProperty()
  @IsNotEmpty()
  end: Date;
  @ApiProperty({ example: 'Messages' })
  @IsNotEmpty()
  messages: string;
}
