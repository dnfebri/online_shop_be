import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';
import { PERMISSIONS } from 'src/enums';

export class UpdateRoleDto {
  @ApiProperty({ example: 'Admin' })
  @IsNotEmpty()
  name: string;

  @IsNotEmpty()
  @ApiProperty({
    example: [PERMISSIONS.ADMIN, PERMISSIONS.USER],
  })
  @IsNotEmpty()
  permission: PERMISSIONS[];
}
