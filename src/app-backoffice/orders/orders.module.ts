import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';
import { OrderLog } from 'src/entities/order-log.entity';
// import { BalanceModule } from '../balance/balance.module';
import { OrderShipping } from 'src/entities/order-shipping.entity';
import { AdminLogModule } from '../admin-log/admin-log.module';
import { BalanceModule } from 'src/app-store/balance/balance.module';
import { NewCustomer } from 'src/entities/new-customer.entity';
import { OrderService } from 'src/app-store/order/order.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderLog, OrderShipping, NewCustomer]),
    BalanceModule,
    AdminLogModule,
  ],
  controllers: [OrdersController],
  providers: [OrdersService, OrderService],
  exports: [OrdersService],
})
export class OrdersModule {}
