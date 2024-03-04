import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { WithdrawStatus } from 'src/enums';
import { Withdraw } from 'src/entities/withdraw.entity';
import { UpdateWithdrawDto } from './dto/update-withdraw.dto';
import { FileService } from 'src/core/file/file.service';
import { NullableType } from 'src/shared/types/nullable.type';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { Admin } from 'src/entities/admin.entity';

@Injectable()
export class WithdrawService {
  constructor(
    @InjectRepository(Withdraw)
    private WithdrawRepository: Repository<Withdraw>,
    private fileService: FileService,
    private readonly datasource: DataSource,
  ) {}

  async findAll(option: {
    limit: number;
    page: number;
    user_id?: string;
    reference?: string;
    status?: WithdrawStatus;
  }): Promise<[Withdraw[], number]> {
    return await this.WithdrawRepository.findAndCount({
      skip: (option.page - 1) * option.limit,
      take: option.limit,
      select: {
        user: {
          id: true,
          name: true,
          membership: {
            bank_name: true,
            account_number: true,
            owner: true,
            passbook: true,
          },
        },
        balance_mutation: {
          id: true,
          reference: true,
        },
      },
      where: {
        balance_mutation: { reference: option.reference },
        status: option.status,
        user: { id: option.user_id },
      },
      relations: { user: { membership: true }, balance_mutation: true },
      order: { id: 'DESC' },
    });
  }

  async findOne(id: number): Promise<NullableType<Withdraw>> {
    return await this.WithdrawRepository.findOne({
      select: {
        user: {
          id: true,
          name: true,
          status: true,
          phone: true,
          email: true,
          membership: {
            bank_name: true,
            account_number: true,
            owner: true,
            passbook: true,
          },
        },
        balance_mutation: {
          id: true,
          reference: true,
          amount: true,
          before: true,
          after: true,
        },
      },
      where: { id },
      relations: { user: { membership: true }, balance_mutation: true },
    });
  }

  async paid(
    payload: UpdateWithdrawDto,
    id: number,
    admin: Admin,
  ): Promise<Withdraw> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const withdraw = await queryRunner.manager.findOneOrFail(Withdraw, {
      where: { id: id },
      relations: { balance_mutation: true },
      lock: { mode: 'pessimistic_write' },
    });
    try {
      if (payload.file) {
        const upload = await this.fileService.upload(payload.file, 'withdraw');
        withdraw.file = upload.key;
      }

      withdraw.status = WithdrawStatus.COMPLETED;

      const res = await queryRunner.manager.save(withdraw);

      await queryRunner.manager.insert(AdminActivity, {
        action: 'accept -> withdraw -> ' + withdraw.balance_mutation.reference,
        action_type: ACTION_TYPE.UPDATE,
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
}
