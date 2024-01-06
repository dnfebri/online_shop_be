import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CoinReedems } from 'src/entities/coin-reedem.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Repository } from 'typeorm';
import { UpdateCoinReedemDTO } from './dto/update-coin-reedem.dto';

@Injectable()
export class CoinReedemsService {
  constructor(
    @InjectRepository(CoinReedems)
    private coinReedemRepository: Repository<CoinReedems>,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<[CoinReedems[], number]> {
    return await this.coinReedemRepository.findAndCount({
      select: {
        user: { id: true, name: true },
        coin_mutation: { id: true, reference: true, amount: true },
      },
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      relations: { coin_reward: true, coin_mutation: true, user: true },
    });
  }

  async findOne(
    condition: EntityCondition<CoinReedems>,
  ): Promise<NullableType<CoinReedems>> {
    return await this.coinReedemRepository.findOne({
      select: {
        user: { id: true, name: true, phone: true },
        coin_mutation: {
          id: true,
          reference: true,
          amount: true,
          before: true,
          after: true,
        },
      },
      where: condition,
      relations: { coin_reward: true, coin_mutation: true, user: true },
    });
  }

  async update(id: number, payload: UpdateCoinReedemDTO): Promise<CoinReedems> {
    const reedem = await this.findOne({ id: id });
    if (!reedem) throw new BadRequestException();
    reedem.status = payload.status;
    return await reedem.save();
  }
}
