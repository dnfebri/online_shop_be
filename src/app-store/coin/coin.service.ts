import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CoinMutation } from 'src/entities/coin-mutation.entity';
import { User } from 'src/entities/user.entity';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { QueryRunner, Repository } from 'typeorm';

@Injectable()
export class CoinService {
  constructor(
    @InjectRepository(CoinMutation)
    private coinMutationRepository: Repository<CoinMutation>,
  ) {}

  async coinMutation(
    paginationOptions: IPaginationOptions,
    user: User,
  ): Promise<[CoinMutation[], number]> {
    return await this.coinMutationRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      where: { user: { id: user.id } },
      order: { id: 'DESC' },
    });
  }

  async mutation(auth: User, queryRunner: QueryRunner, payload: any) {
    const user = await queryRunner.manager.findOneOrFail(User, {
      where: { id: auth.id },
      lock: { mode: 'pessimistic_write' },
    });

    const before = user.coin;
    const after = +before - +payload.amount;

    const coin = await queryRunner.manager.save(CoinMutation, {
      reference: payload.reference,
      amount: payload.amount,
      before: before,
      after: after,
      description: payload.description,
      user: { id: user.id },
    });

    Object.assign(user, { coin: after });
    await queryRunner.manager.save(user);
    return coin;
  }
}
