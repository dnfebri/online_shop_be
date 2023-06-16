import { Module } from '@nestjs/common';
import { EasywaModule } from './easywa/easywa.module';
import { ShipperModule } from './shipper/shipper.module';

@Module({
  imports: [EasywaModule, ShipperModule],
})
export class VendorModule {}
