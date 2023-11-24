import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateUpdateFeaturesDto {
  @ApiProperty({ example: 'Jhony' })
  @IsNotEmpty()
  name: string;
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
