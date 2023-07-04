import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BalanceMutation } from 'src/entities/balance-mutation.entity';
import { User } from 'src/entities/user.entity';
import { Repository, DataSource, QueryRunner } from 'typeorm';
import { BalanceType } from 'src/enums';
import { CreateBalanceDto } from './dto/create-balance.dto';
import { ulid } from 'ulid';

@Injectable()
export class BalanceService {
  constructor(
    @InjectRepository(BalanceMutation)
    private balanceMutationRepository: Repository<BalanceMutation>,
    private datasource: DataSource,
  ) {}

  async findAll(
    option: {
      limit: number;
      page: number;
      reference?: string;
      type?: BalanceType;
    },
    user: User,
  ): Promise<[BalanceMutation[], number]> {
    const [data, count] = await this.balanceMutationRepository.findAndCount({
      skip: (option.page - 1) * option.limit,
      take: option.limit,
      where: {
        reference: option.reference,
        type: option.type,
        user: { id: user.id },
      },
      relations: { withdraw: true, reward: true },
      order: { id: 'DESC' },
    });

    return [data, count];
  }

  //race condition test
  async test(auth: User): Promise<void> {
    for (let i = 0; i < 100; i++) {
      const type = i % 2 === 0 ? BalanceType.CREDIT : BalanceType.DEBIT;
      const queryRunner = this.datasource.createQueryRunner();

      try {
        await queryRunner.connect();

        await queryRunner.startTransaction();

        await this.mutation(
          {
            reference: ulid(),
            type: type,
            amount: 1,
            description: 'race condition test',
          },
          auth,
          queryRunner,
        );

        await queryRunner.commitTransaction();
      } catch (error) {
        await queryRunner.rollbackTransaction();
        console.error('balance transaction:', error);
        throw new InternalServerErrorException('balance transaction error');
      } finally {
        await queryRunner.release();
      }
    }
  }

  async mutation(
    payload: CreateBalanceDto,
    auth: User,
    queryRunner: QueryRunner,
  ): Promise<BalanceMutation> {
    //lock balance
    const user = await queryRunner.manager.findOneOrFail(User, {
      where: { id: auth.id },
      lock: { mode: 'pessimistic_write' },
    });

    const before = user.balance;
    let after: number;

    if (payload.type == BalanceType.CREDIT) {
      after = before + payload.amount;
    } else {
      after = before - payload.amount;
    }

    const balance = await queryRunner.manager.save(BalanceMutation, {
      reference: payload.reference,
      type: payload.type,
      amount: payload.amount,
      before,
      after,
      description: payload.description,
      user: { id: user.id },
    });

    //unlock balance
    Object.assign(user, { balance: after });
    await queryRunner.manager.save(user);

    return balance;
  }

  find(user: User): Promise<BalanceMutation[]> {
    return this.balanceMutationRepository.find({
      where: {
        user: { id: user.id },
      },
      relations: {
        withdraw: true,
      },
    });
  }
}
