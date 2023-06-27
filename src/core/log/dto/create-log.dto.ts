import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class CreateLogDto {
  @ApiProperty({ example: 'Easywa' })
  @IsNotEmpty()
  model: string;

  @ApiProperty({ example: 'request-id' })
  @IsOptional()
  model_id?: string;

  @ApiProperty({ example: 'send-message' })
  @IsNotEmpty()
  action: string;

  @ApiProperty({
    example: '{"status": true,"msg": "success send message to 081805205618"}',
  })
  @IsOptional()
  meta?: object;
}
