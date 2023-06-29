import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class CreateMembershipDto {
  @ApiProperty({ example: '0207048579270002' })
  @IsNotEmpty()
  nik: string;

  @ApiProperty()
  @IsNotEmpty()
  ktp: string;

  @ApiProperty({ example: 'Bank BCA' })
  @IsNotEmpty()
  bank_name: string;

  @ApiProperty({ example: 'Jhon Albole' })
  @IsNotEmpty()
  owner: string;

  @ApiProperty({ example: '0309283943' })
  @IsNotEmpty()
  account_number: string;

  @ApiProperty()
  @IsNotEmpty()
  passbook: string;
}
