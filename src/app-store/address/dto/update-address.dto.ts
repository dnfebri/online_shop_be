import { ApiProperty } from '@nestjs/swagger';
import { CreateAddressDto } from './create-address.dto';
import { IsOptional } from 'class-validator';

export class UpdateAddressDto extends CreateAddressDto {
  @ApiProperty({ example: true })
  @IsOptional()
  is_default: boolean;
}
