import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BalanceMutation } from 'src/entities/balance-mutation.entity';
import { User } from 'src/entities/user.entity';
import { Repository, DataSource, QueryRunner, EntityManager } from 'typeorm';
import { BalanceName, BalanceType, RewardStatus } from 'src/enums';
import { CreateBalanceDto } from './dto/create-balance.dto';
import { ulid } from 'ulid';

@Injectable()
export class BalanceService {
  constructor(
    @InjectRepository(BalanceMutation)
    private balanceMutationRepository: Repository<BalanceMutation>,
    private datasource: DataSource,
    private entityManager: EntityManager,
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
      const name =
        i % 2 === 0 ? BalanceName.COMITION_BALANCE : BalanceName.ORDER_BALANCE;
      const queryRunner = this.datasource.createQueryRunner();

      try {
        await queryRunner.connect();

        await queryRunner.startTransaction();

        await this.mutation(
          {
            reference: ulid(),
            type: type,
            amount: 1,
            name: name,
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
    const amount = Number(payload.amount);

    let before: number;

    if (payload.name === BalanceName.ORDER_BALANCE) {
      before = user.order_balance;
    } else before = user.balance;
    let after: number;

    if (payload.type == BalanceType.CREDIT) {
      after = before + amount;
    } else {
      after = before - amount;
    }

    const balance = await queryRunner.manager.save(BalanceMutation, {
      name: payload.name,
      reference: payload.reference,
      type: payload.type,
      amount: amount,
      before,
      after,
      description: payload.description,
      user: { id: user.id },
    });

    //unlock balance
    if (payload.name == BalanceName.ORDER_BALANCE) {
      Object.assign(user, { order_balance: after });
    } else Object.assign(user, { balance: after });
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

  async findCommission(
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
        name: BalanceName.COMITION_BALANCE,
      },
      relations: { withdraw: true, reward: true },
      order: { id: 'DESC' },
    });

    return [data, count];
  }

  async commissionSummary(auth: User) {
    const query = `
      SELECT 
        (SELECT SUM(amount) FROM balance_mutation WHERE user_id = '${auth.id}' AND reference LIKE '#WD-%') as total_withdraw,
        (SELECT SUM(amount) FROM reward WHERE user_id = '${auth.id}' AND status = '${RewardStatus.PENDING}') as pending_commission,
        (SELECT SUM(amount) FROM reward WHERE user_id = '${auth.id}' AND status IN ('${RewardStatus.DISBURSE}', '${RewardStatus.PENDING}')) as total_commission;
    `;
    const result = await this.entityManager.query(query);
    return result[0];
  }
}
