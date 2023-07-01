import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BalanceMutation } from 'src/entities/balance-mutation.entity';
import { User } from 'src/entities/user.entity';
import { Repository, DataSource } from 'typeorm';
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
  async test(user: User): Promise<void> {
    for (let i = 0; i < 100; i++) {
      const type = i % 2 === 0 ? BalanceType.CREDIT : BalanceType.DEBIT;
      await this.create(
        {
          reference: ulid(),
          type: type,
          amount: 1,
          description: 'race condition test',
        },
        user,
      );
    }
  }

  async create(
    payload: CreateBalanceDto,
    user: User,
  ): Promise<BalanceMutation> {
    const queryRunner = this.datasource.createQueryRunner();

    try {
      await queryRunner.connect();

      await queryRunner.startTransaction();

      //lock balance
      const userBalance = await queryRunner.query(
        `SELECT balance FROM user WHERE id = '${user.id}' FOR UPDATE`,
      );

      const before = userBalance[0].balance;
      let after: number;

      if (payload.type == BalanceType.CREDIT) {
        after = before + payload.amount;
      } else {
        after = before - payload.amount;
      }

      const balance = this.balanceMutationRepository.save(
        this.balanceMutationRepository.create({
          reference: payload.reference,
          type: payload.type,
          amount: payload.amount,
          before,
          after,
          description: payload.description,
          user: { id: user.id },
        }),
      );

      //release balance
      await queryRunner.query(
        `UPDATE user set balance=${after} WHERE id = '${user.id}'`,
      );

      await queryRunner.commitTransaction();

      return balance;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      if (error.code == 'ER_WARN_DATA_OUT_OF_RANGE')
        throw new BadRequestException('insufficient balance');
      console.error('balance transaction:', error);
      throw new InternalServerErrorException('balance transaction error');
    } finally {
      await queryRunner.release();
    }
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
