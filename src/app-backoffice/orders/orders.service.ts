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

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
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

  async update(status: OrderStatus, id: string): Promise<Order> {
    const order = await this.findOne({ id });

    Object.assign(order, { status });

    return await this.ordersRepository.save(order);
  }

  // async summary(){
  //   const order = await this.ordersRepository.countBy(sta);
  // }
}
