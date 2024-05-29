import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty } from 'class-validator';

export class GetOrderInvoiceDto {
  @ApiProperty({ example: '01HXXM1S10KS63FMA27JFHEAYE' })
  @IsNotEmpty()
  invoice: string;
}
