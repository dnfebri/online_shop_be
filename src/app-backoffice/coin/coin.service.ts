import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { rootTreeInterface } from 'src/app-store/referral/referral.interface';
import { CoinMutation } from 'src/entities/coin-mutation.entity';
import { Coin } from 'src/entities/coin.entity';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Repository } from 'typeorm';

@Injectable()
export class CoinService {
  constructor(
    @InjectRepository(Coin) private pointRepository: Repository<Coin>,
    @InjectRepository(CoinMutation)
    private coinMutationRepository: Repository<CoinMutation>,
  ) {}
  private db = process.env.DATABASE_NAME;

  async findAll(
    paginationOptions: IPaginationOptions,
  ): Promise<[Coin[], number]> {
    const [data, count] = await this.pointRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
    return [data, count];
  }

  async coinMutation(
    paginationOptions: IPaginationOptions,
  ): Promise<[CoinMutation[], number]> {
    return await this.coinMutationRepository.findAndCount({
      select: { user: { name: true, id: true } },
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      relations: { user: true },
    });
  }

  async rootTree(id: string, level: number): Promise<rootTreeInterface[]> {
    return await this.pointRepository.query(`WITH RECURSIVE tree AS (
        SELECT id, parent_id, 0 AS lvl
        FROM ${this.db}.user
        WHERE id = '${id}'

        UNION ALL

        SELECT t1.id, t1.parent_id, t2.lvl + 1
        FROM ${this.db}.user t1
        JOIN tree t2 ON t2.parent_id = t1.id
        WHERE t2.lvl < ${level}
    ) SELECT * from tree WHERE id != '${id}'`);
  }
}
