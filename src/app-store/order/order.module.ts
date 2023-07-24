import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderService } from './order.service';
import { Order } from 'src/entities/order.entity';
import { OrderController } from './order.controller';
import { BalanceModule } from '../balance/balance.module';
import { OrderLog } from 'src/entities/order-log.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderLog]), BalanceModule],
  providers: [OrderService],
  exports: [OrderService],
  controllers: [OrderController],
})
export class OrderModule {}
