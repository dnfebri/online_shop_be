import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { DeepPartial, Repository } from 'typeorm';
import { CreateOrderDto } from './dto/create-orders.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
  ) {}

  async create(data: CreateOrderDto): Promise<Order> {
    try {
      return await this.ordersRepository.save(
        this.ordersRepository.create(data),
      );
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<Order[]> {
    try {
      return await this.ordersRepository.find({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findById(
    condition: EntityCondition<Order>,
  ): Promise<NullableType<Order>> {
    const order = await this.ordersRepository.findOne({
      where: condition,
    });

    if (!order) {
      throw new ConflictException('cant find order');
    }
    return await this.ordersRepository.findOne({
      where: condition,
      relations: ['shipping', 'payment', 'orderLog', 'orderItem'],
    });
  }

  async update(data: DeepPartial<Order>, id: number): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: {
        id: id,
      },
    });

    if (!order) {
      throw new ConflictException('cant find order');
    }
    return await this.ordersRepository.save(
      this.ordersRepository.create({
        id,
        ...data,
      }),
    );
  }

  async softDelete(id: number): Promise<void> {
    await this.ordersRepository.softDelete(id);
  }
}
