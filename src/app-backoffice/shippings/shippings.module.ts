import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShippingsController } from './shippings.controller';
import { ShippingsService } from './shippings.service';
import { ShippingExpedition } from 'src/entities/shipping-expeditions.entity';

@Module({
  imports: [TypeOrmModule.forFeature([ShippingExpedition])],
  controllers: [ShippingsController],
  providers: [ShippingsService],
})
export class ShippingsModule {}
