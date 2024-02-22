import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CoinReedems } from 'src/entities/coin-reedem.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { DataSource, Repository } from 'typeorm';
import { UpdateCoinReedemDTO } from './dto/update-coin-reedem.dto';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { Admin } from 'src/entities/admin.entity';

@Injectable()
export class CoinReedemsService {
  constructor(
    @InjectRepository(CoinReedems)
    private coinReedemRepository: Repository<CoinReedems>,
    private readonly datasource: DataSource,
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

  async update(
    id: number,
    payload: UpdateCoinReedemDTO,
    admin: Admin,
  ): Promise<CoinReedems> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const coinReedem = await queryRunner.manager.findOneOrFail(CoinReedems, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });
    try {
      await queryRunner.manager.update(
        CoinReedems,
        { id: coinReedem.id },
        { status: payload.status },
      );
      await queryRunner.manager.insert(AdminActivity, {
        action: `confirm -> redeem -> ${coinReedem.reedem_code}`,
        action_type: ACTION_TYPE.UPDATE,
        admin,
      });
      await queryRunner.commitTransaction();
      return coinReedem;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
    // const reedem = await this.findOne({ id: id });
    // if (!reedem) throw new BadRequestException();
    // reedem.status = payload.status;
    // return await reedem.save();
  }
}
