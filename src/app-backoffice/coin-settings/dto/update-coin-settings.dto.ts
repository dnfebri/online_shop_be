import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateCoinSettingsDto {
  // @ApiProperty({ example: 2 })
  // @IsNotEmpty()
  // margin_level: number;

  @ApiProperty({ example: 'TNC Example' })
  @IsNotEmpty()
  term_and_condition: string;
}
