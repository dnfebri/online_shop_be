import { BadRequestException, Injectable } from '@nestjs/common';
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

  async getFee(amount: number, selectedPayment: Payment): Promise<number> {
    const payment = await this.findOne({ id: selectedPayment.id });

    if (!payment) throw new BadRequestException(`Invalid payment`);

    if (amount > payment.max_amount)
      throw new BadRequestException(
        `The selected payment method is a maximum ${payment.max_amount}`,
      );
    if (amount < payment.min_amount)
      throw new BadRequestException(
        `The selected payment method is a minimum ${payment.min_amount}`,
      );
    return payment.fee_flat + (payment.fee_percentage * amount) / 100;
  }
}
