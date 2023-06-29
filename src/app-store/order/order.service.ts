import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { Repository } from 'typeorm';
import { CreateOrderDto } from './dto/order-create.dto';
import { OrderStatus } from 'src/enums';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  create(payload: CreateOrderDto): Promise<Order> {
    return this.orderRepository.save(this.orderRepository.create(payload));
  }

  async updateStatus(invoiceId: string, status: OrderStatus) {
    const order = await this.orderRepository.findOne({
      where: {
        invoice: invoiceId,
      },
    });
    // TODO Validate status
    if (order?.status === status) {
      return;
    }
    await this.orderRepository.update(
      {
        invoice: invoiceId,
      },
      {
        status,
      },
    );
  }
}
