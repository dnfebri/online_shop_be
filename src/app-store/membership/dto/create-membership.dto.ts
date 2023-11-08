import { ApiProperty } from '@nestjs/swagger';
// import { Type } from 'class-transformer';
import { IsNotEmpty } from 'class-validator';

export class CreateMembershipDto {
  @ApiProperty({ example: '0207048579270002' })
  @IsNotEmpty()
  nik: string;

  // @ApiProperty({
  //   type: 'string',
  //   format: 'binary',
  //   required: false,
  // })
  // @Type(() => Buffer)
  // ktp: Express.Multer.File;

  @ApiProperty({ example: 'Bank BCA' })
  @IsNotEmpty()
  bank_name: string;

  @ApiProperty({ example: 'Jhon Albole' })
  @IsNotEmpty()
  owner: string;

  @ApiProperty({ example: '0309283943' })
  @IsNotEmpty()
  account_number: string;

  // @ApiProperty({
  //   type: 'string',
  //   format: 'binary',
  //   required: false,
  // })
  // @Type(() => Buffer)
  // passbook: Express.Multer.File;
}
