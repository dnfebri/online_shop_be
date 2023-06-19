import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreatePaymentDto } from './dto/create-payments.dto';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { UpdatePaymentDto } from './dto/update-payments.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { PaymentChannels } from 'src/entities/payment_channels.entity';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(PaymentChannels)
    private paymentRepository: Repository<PaymentChannels>,
  ) {}

  async create(data: CreatePaymentDto): Promise<PaymentChannels> {
    try {
      return await this.paymentRepository.save(
        this.paymentRepository.create(data),
      );
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<PaymentChannels[]> {
    try {
      return await this.paymentRepository.find({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findById(condition: EntityCondition<PaymentChannels>) {
    const payment = this.paymentRepository.findOne({
      where: condition,
    });
    if (!payment) {
      throw new ConflictException('cant find payment');
    }
    return await this.paymentRepository.findOne({
      where: condition,
    });
  }

  async update(data: UpdatePaymentDto, id: string): Promise<PaymentChannels> {
    const payment = await this.paymentRepository.findOne({
      where: {
        id: id,
      },
    });
    if (!payment) {
      throw new ConflictException('cant find paymnet');
    }
    return await this.paymentRepository.save(
      this.paymentRepository.create({
        id,
        ...data,
      }),
    );
  }

  async softDelete(id: string): Promise<void> {
    try {
      await this.paymentRepository.softDelete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
