import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Payment } from 'src/entities/payment.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { Repository } from 'typeorm';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
  ) {}

  findOne(fields: EntityCondition<Payment>): Promise<NullableType<Payment>> {
    return this.paymentRepository.findOne({
      where: fields,
    });
  }

  findMany(fields: EntityCondition<Payment>): Promise<Payment[]> {
    return this.paymentRepository.find({
      where: fields,
    });
  }

  getFee(amount: number, payment: Payment): Promise<number> {
    return Promise.resolve(
      payment.fee_flat + (payment.fee_percentage * amount) / 100,
    );
  }
}
