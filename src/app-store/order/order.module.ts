import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderService } from './order.service';
import { Order } from 'src/entities/order.entity';
import { OrderLog } from 'src/entities/order-log.entity';
import { OrderPaymentModule } from '../order-payment/order-payment.module';
import { OrderController } from './order.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderLog]), OrderPaymentModule],
  providers: [OrderService],
  exports: [OrderService],
  controllers: [OrderController],
})
export class OrderModule {}
