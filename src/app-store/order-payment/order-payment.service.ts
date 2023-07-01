import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { OrderPayment } from 'src/entities/order-payment.entity';
import { Repository } from 'typeorm';
import { CreateOrderPaymentDto } from './dto/create-order-payment.dto';
import { PaymentStatus } from 'src/enums';

@Injectable()
export class OrderPaymentService {
  constructor(
    @InjectRepository(OrderPayment)
    private orderPaymentRepository: Repository<OrderPayment>,
  ) {}

  create(payload: CreateOrderPaymentDto): Promise<OrderPayment> {
    return this.orderPaymentRepository.save(
      this.orderPaymentRepository.create(payload),
    );
  }

  async updateStatus(id: number, status: PaymentStatus, payload: object) {
    return await this.orderPaymentRepository.update(
      {
        id,
      },
      {
        status,
        callback: payload,
      },
    );
  }
}
