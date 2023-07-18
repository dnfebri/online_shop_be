import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { Repository } from 'typeorm';
import { OrderFilter } from './order.interface';
import { OrderStatus } from 'src/enums';
import { OrderLog } from 'src/entities/order-log.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(OrderLog)
    private orderLogRepository: Repository<OrderLog>,
  ) {}

  async findManyWithPagination(filter: OrderFilter): Promise<Order[]> {
    try {
      return await this.ordersRepository.find({
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
        select: {
          user: { id: true, name: true, phone: true },
          payment: { name: true },
          shipping: {
            is_cod: true,
            is_insurance: true,
            insurance_fee: true,
            fee: true,
          },
        },
        relations: {
          payment: true,
          shipping: true,
          user: true,
        },
        where: {
          user: { id: filter.user },
          invoice: filter.invoice,
          status: filter.status,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findOne(condition: EntityCondition<Order>): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: condition,
      relations: {
        shipping: true,
        payment: true,
        order_items: true,
        order_logs: true,
      },
    });

    if (!order) {
      throw new BadRequestException('invalid order');
    }

    return order;
  }

  async updateStatus(status: OrderStatus, id: number): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: { id },
      select: { id: true, status: true },
    });
    if (!order) {
      throw new BadRequestException('invalid order');
    }

    if (order.status !== status) {
      await this.orderLogRepository.insert({
        status,
        description: this.getDescriptionByStatus(status),
        order,
      });

      Object.assign(order, { status });
      return await this.ordersRepository.save(order);
    }

    return order;
  }

  private getDescriptionByStatus(status: OrderStatus) {
    return {
      [OrderStatus.PENDING]: 'Waiting for payment',
      [OrderStatus.NEW]: 'Payment successfully made',
      [OrderStatus.PREPARE]: 'Order being prepared',
      [OrderStatus.SHIPPING]: 'Order in transit to destination',
      [OrderStatus.RECIEVED]: 'Order received',
      [OrderStatus.COMPLAINT]: 'Order in complaint stage',
      [OrderStatus.COMPLETED]: 'Order completed',
      [OrderStatus.CANCELED]: 'Order canceled',
      default: `Status changed to ${status}.`,
    }[status];
  }

  // async summary(){
  //   const order = await this.ordersRepository.countBy(sta);
  // }
}
