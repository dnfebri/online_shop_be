import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateRoleDto {
  @ApiProperty({ example: 'Admin' })
  @IsNotEmpty()
  name: string;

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
