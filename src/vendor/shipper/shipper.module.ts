import { Global, Module } from '@nestjs/common';
import { ShipperService } from './shipper.service';
import { HttpModule } from '@nestjs/axios';
import { SettingModule } from 'src/core/setting/setting.module';

@Global()
@Module({
  imports: [HttpModule, SettingModule],
  providers: [ShipperService],
  exports: [ShipperService],
})
export class ShipperModule {}
