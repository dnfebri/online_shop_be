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
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { CreateBalanceDto } from './dto/create-balance.dto';

@Injectable()
export class BalanceService {
  constructor(
    @InjectRepository(BalanceMutation)
    private balanceMutationRepository: Repository<BalanceMutation>,
    private datasource: DataSource,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
    user: User,
  ): Promise<BalanceMutation[]> {
    return await this.balanceMutationRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      where: {
        user: { id: user.id },
      },
    });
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
