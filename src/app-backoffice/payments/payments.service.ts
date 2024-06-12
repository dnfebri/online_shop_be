import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Not, Repository } from 'typeorm';
import { CreatePaymentDto } from './dto/create-payments.dto';
import {
  EntityCondition,
  EntityConditionOrder,
  EntityConditionSelect,
} from 'src/shared/types/entity-condition.type';
import { UpdatePaymentDto } from './dto/update-payments.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Payment } from 'src/entities/payment.entity';
import { FileService } from 'src/core/file/file.service';
import { NullableType } from 'src/shared/types/nullable.type';
import { HowToPayDto } from './dto/update-howToPay.dto';
import {
  createLog,
  deleteLog,
  updateLog,
} from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { Admin } from 'src/entities/admin.entity';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';

@Injectable()
export class PaymentsService {
  constructor(
    @InjectRepository(Payment)
    private paymentRepository: Repository<Payment>,
    private fileService: FileService,
    private datasource: DataSource,
  ) {}

  async create(data: CreatePaymentDto, admin: Admin): Promise<Payment> {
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
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(Payment, {
          img: imgKey,
          name: data.name,
          provider: data.provider,
          group: data.group,
          code: data.code,
          fee_flat: data.fee_flat,
          fee_percentage: data.fee_percentage,
          min_amount: data.min_amount,
          max_amount: data.max_amount,
        }),
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.PAYMENT, res.name),
        action_type: ACTION_TYPE.CREATE,
        admin,
      });
      await queryRunner.commitTransaction();
      return res;
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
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

  async findMany(
    condition?: EntityCondition<Payment>,
    byOrder?: EntityConditionOrder<Payment>,
    select?: EntityConditionSelect<Payment>,
  ): Promise<Payment[]> {
    try {
      return await this.paymentRepository.find({
        where: condition,
        order: byOrder,
        select: select,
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

  async update(
    id: number,
    data: UpdatePaymentDto,
    admin: Admin,
  ): Promise<Payment> {
    const isExist = await this.paymentRepository.exist({
      where: {
        id: Not(id),
        group: data.group,
        code: data.code,
      },
    });
    if (isExist) {
      throw new ConflictException('Already exist for code and group');
    }

    let img: string | undefined;
    if (data.img) {
      img = (await this.fileService.upload(data.img, 'payments')).key;
    }
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const payment = await queryRunner.manager.findOneOrFail(Payment, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });
    const meta = getDeepDiff(
      {
        img: payment.img,
        name: payment.name,
        provider: payment.provider,
        group: payment.group,
        code: payment.code,
        fee_flat: +payment.fee_flat,
        fee_percentage: +payment.fee_percentage,
        min_amount: +payment.min_amount,
        max_amount: +payment.max_amount,
      },
      {
        img: data.img ? img : payment.img,
        name: data.name,
        provider: data.provider,
        group: data.group,
        code: data.code,
        fee_flat: +data.fee_flat,
        fee_percentage: +data.fee_percentage,
        min_amount: +data.min_amount,
        max_amount: +data.max_amount,
      },
    );

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return payment;
    }
    try {
      await queryRunner.manager.update(
        Payment,
        { id: payment.id },
        {
          img,
          name: data.name,
          provider: data.provider,
          group: data.group,
          code: data.code,
          fee_flat: data.fee_flat,
          fee_percentage: data.fee_percentage,
          min_amount: data.min_amount,
          max_amount: data.max_amount,
        },
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.PAYMENT, payment.name),
        action_type: ACTION_TYPE.UPDATE,
        meta,
        admin,
      });

      await queryRunner.commitTransaction();
      return payment;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async updateHowToPay(
    id: number,
    data: HowToPayDto,
    admin: Admin,
  ): Promise<Payment> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const payment = await queryRunner.manager.findOneOrFail(Payment, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });
    try {
      payment.how_to_pay = data.howToPay;

      const res = await queryRunner.manager.save(payment);

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.PAYMENT + ' How to pay', payment.name),
        action_type: ACTION_TYPE.UPDATE,
        admin,
      });

      await queryRunner.commitTransaction();

      return res;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: number, admin: Admin): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const payment = await queryRunner.manager.findOneOrFail(Payment, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });
    try {
      await queryRunner.manager.delete(Payment, { id: payment.id });

      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(ModuleName.PAYMENT, payment.name),
        action_type: ACTION_TYPE.DELETE,
        admin,
      });

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }
}
