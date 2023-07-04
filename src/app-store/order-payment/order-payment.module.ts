import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrderPaymentService } from './order-payment.service';
import { OrderPayment } from 'src/entities/order-payment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([OrderPayment])],
  providers: [OrderPaymentService],
  exports: [OrderPaymentService],
})
export class OrderPaymentModule {}
