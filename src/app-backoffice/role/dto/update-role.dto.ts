import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class UpdateRoleDto {
  @ApiProperty({ example: 'Admin' })
  @IsNotEmpty()
  name: string;

  @IsNotEmpty()
  @ApiProperty({
    example: `{
    "name" : "Admin",
    "isActive" : true
  }`,
  })
  @IsNotEmpty()
  permission: {
    name: string;
    isActive: boolean;
  };
}
