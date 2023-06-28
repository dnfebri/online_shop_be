import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderShippingService } from './order-shipping.service';
import { OrderShipping } from 'src/entities/order-shipping.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OrderShipping])],
  providers: [OrderShippingService],
  exports: [OrderShippingService],
})
export class OrderShippingModule {}
