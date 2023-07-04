import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { OrderPayment } from 'src/entities/order-payment.entity';
import { Repository } from 'typeorm';
import { PaymentStatus } from 'src/enums';

@Injectable()
export class OrderPaymentService {
  constructor(
    @InjectRepository(OrderPayment)
    private orderPaymentRepository: Repository<OrderPayment>,
  ) {}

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
