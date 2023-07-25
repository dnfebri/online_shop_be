import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { OrderLog } from 'src/entities/order-log.entity';
import { BalanceModule } from '../balance/balance.module';
import { OrderShipping } from 'src/entities/order-shipping.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderLog, OrderShipping]),
    BalanceModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
