import { Module } from '@nestjs/common';
import { EasywaModule } from './easywa/easywa.module';

@Module({
  imports: [EasywaModule],
})
export class VendorModule {}
