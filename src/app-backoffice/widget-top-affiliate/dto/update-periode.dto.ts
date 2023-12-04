import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdatePeriodeDTO {
  @ApiProperty({
    example: '1',
  })
  @IsNotEmpty()
  season: string;

  @ApiProperty()
  @IsNotEmpty()
  start: Date;

  @ApiProperty()
  @IsNotEmpty()
  end: Date;
}
