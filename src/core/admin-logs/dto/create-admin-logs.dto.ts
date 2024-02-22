import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';
import { ACTION_TYPE } from 'src/enums/log.enum';

export class CreateAdminLogsDTO {
  @ApiProperty({
    example: '{"status": true,"msg": "success send message to 081805205618"}',
  })
  @IsOptional()
  meta?: object;

  @ApiProperty({ example: 'create -> admin -> Tegar Saputra' })
  @IsNotEmpty()
  action: string;

  @ApiProperty({ example: ACTION_TYPE.CREATE })
  @IsNotEmpty()
  action_type: ACTION_TYPE;
}
