import { Global, Module } from '@nestjs/common';
import { ShipperService } from './shipper.service';
import { HttpModule } from '@nestjs/axios';

@Global()
@Module({
  imports: [HttpModule],
  providers: [ShipperService],
  exports: [ShipperService],
})
export class ShipperModule {}
