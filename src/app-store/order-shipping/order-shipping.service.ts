import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { OrderShipping } from 'src/entities/order-shipping.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { Repository } from 'typeorm';
import { CreateOrderShippingDto } from './dto/create-order-shipping.dto';

@Injectable()
export class OrderShippingService {
  constructor(
    @InjectRepository(OrderShipping)
    private orderShippingRepository: Repository<OrderShipping>,
  ) {}

  findOne(
    fields: EntityCondition<OrderShipping>,
  ): Promise<NullableType<OrderShipping>> {
    return this.orderShippingRepository.findOne({
      where: fields,
    });
  }

  create(payload: CreateOrderShippingDto): Promise<OrderShipping> {
    return this.orderShippingRepository.save(
      this.orderShippingRepository.create(payload),
    );
  }
}
