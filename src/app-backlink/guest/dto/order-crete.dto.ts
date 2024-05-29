import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional } from 'class-validator';

export class OrderCreateDto {
  @ApiProperty({ example: '08123456799' })
  // @Validate(IsNotExist, ['User'], {
  //   message: 'phoneAlreadyExists',
  // })
  @IsNotEmpty()
  phone: string;

  @ApiProperty({ example: 'John Doe' })
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'R4X68O5NMR', required: false })
  @IsOptional()
  referral: string;

  @ApiProperty({ example: [1, 2, 3] })
  @IsNotEmpty()
  productId: string[];

  @ApiProperty({ example: [1, 1, 1] })
  @IsNotEmpty()
  quantity: string[];
}
