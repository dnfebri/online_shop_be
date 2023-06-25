import { Module } from '@nestjs/common';
import { EasywaModule } from './easywa/easywa.module';
import { ShipperModule } from './shipper/shipper.module';
import { XenditModule } from './xendit/xendit.module';

@Module({
  imports: [EasywaModule, ShipperModule, XenditModule],
})
export class VendorModule {}
