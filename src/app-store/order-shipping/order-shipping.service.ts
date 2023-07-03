import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { OrderShipping } from 'src/entities/order-shipping.entity';
import { Repository } from 'typeorm';

@Injectable()
export class OrderShippingService {
  constructor(
    @InjectRepository(OrderShipping)
    private orderShippingRepository: Repository<OrderShipping>,
  ) {}
}
