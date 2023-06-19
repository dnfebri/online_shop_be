import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShippingsController } from './shippings.controller';
import { ShippingsService } from './shippings.service';
import { ShippingExpeditions } from 'src/entities/shipping_expeditions.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ShippingExpeditions])],
  controllers: [ShippingsController],
  providers: [ShippingsService],
})
export class ShippingsModule {}
