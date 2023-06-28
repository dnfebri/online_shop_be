import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { OrderPayment } from 'src/entities/order-payment.entity';
import { Repository } from 'typeorm';
import { CreateOrderPaymentDto } from './dto/create-order-payment.dto';

@Injectable()
export class OrderPaymentService {
  constructor(
    @InjectRepository(OrderPayment)
    private orderPaymentRepository: Repository<OrderPayment>,
  ) {}

  create(payload: CreateOrderPaymentDto): Promise<OrderPayment> {
    return this.orderPaymentRepository.save(
      this.orderPaymentRepository.create(payload)
    );
  }

}
