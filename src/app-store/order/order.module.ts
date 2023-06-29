import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderService } from './order.service';
import { Order } from 'src/entities/order.entity';
import { OrderLog } from 'src/entities/order-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderLog])],
  providers: [OrderService],
  exports: [OrderService],
})
export class OrderModule {}
