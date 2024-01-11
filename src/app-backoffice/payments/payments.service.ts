import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { CreatePaymentDto } from './dto/create-payments.dto';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { UpdatePaymentDto } from './dto/update-payments.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Payment } from 'src/entities/payment.entity';
import { FileService } from 'src/core/file/file.service';
import { NullableType } from 'src/shared/types/nullable.type';
import { HowToPayDto } from './dto/update-howToPay.dto';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    private fileService: FileService,
  ) {}

  async create(data: CreatePaymentDto): Promise<Payment> {
    let imgKey = '';
    const isExist = await this.paymentRepository.exist({
      where: {
        group: data.group,
        code: data.code,
      },
    });
    if (isExist) {
      throw new ConflictException('Already exist for code and group');
    }

    if (data.img) {
      const image = await this.fileService.upload(data.img, 'payments');
      imgKey = image.key;
    }
    return await this.paymentRepository.save(
      this.paymentRepository.create({
        ...data,
        img: imgKey,
      }),
    );
  }

  async findOne(condition: EntityCondition<Payment>): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: condition,
    });
    if (!payment) {
      throw new NotFoundException('cant find payment');
    }
    return payment;
  }

  async findMany(condition?: EntityCondition<Payment>): Promise<Payment[]> {
    try {
      return await this.paymentRepository.find({
        where: condition,
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async fillterPaymentsByName(
    context: string,
  ): Promise<NullableType<Payment[]>> {
    try {
      const payment = await this.paymentRepository
        .createQueryBuilder('payment')
        .where('payment.name like :name', { name: `%${context}%` })
        .getMany();
      if (!payment) throw new NotFoundException();
      return payment;
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<[Payment[], number]> {
    try {
      const [data, count] = await this.paymentRepository.findAndCount({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
      });
      return [data, count];
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findById(condition: EntityCondition<Payment>) {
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

  async update(id: number, data: UpdatePaymentDto): Promise<Payment> {
    const payment = await this.findOne({
      id,
    });
    const isExist = await this.paymentRepository.exist({
      where: {
        id: Not(payment.id),
        group: data.group,
        code: data.code,
      },
    });
    if (isExist) {
      throw new ConflictException('Already exist for code and group');
    }

    payment.name = data.name;
    payment.provider = data.provider;
    payment.group = data.group;
    payment.fee_flat = data.fee_flat;
    payment.fee_percentage = data.fee_percentage;
    payment.min_amount = data.min_amount;
    payment.max_amount = data.max_amount;
    payment.is_active = data.is_active;

    if (data.img) {
      const image = await this.fileService.upload(data.img, 'payments');
      payment.img = image.key;
    }
    return payment.save();
  }

  async updateHowToPay(id: number, data: HowToPayDto): Promise<Payment> {
    const payment = await this.paymentRepository.findOne({
      where: { id: id },
    });
    if (!payment) {
      throw new NotFoundException('cant find payment');
    }
    payment.how_to_pay = data.howToPay;
    return payment.save();
  }

  async remove(id: number): Promise<void> {
    await this.paymentRepository.delete(id);
  }
}
