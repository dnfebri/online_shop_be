import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, MoreThan, Repository } from 'typeorm';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { CoinSettings } from 'src/entities/coin-settings.entity';
import { CreateCoinSettingsDto } from './dto/create-coin-settings.dto';
import { UpdateCoinSettingsDto } from './dto/update-coin-settings.dto';
import { CoinEventType } from 'src/enums/coin.enum';
import { UpdateCalculationStatusCoinSettingDto } from './dto/update-calculation-status.dto';
import {
  createLog,
  deleteLog,
  updateLog,
} from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { Admin } from 'src/entities/admin.entity';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';

@Injectable()
export class CoinSettingsService {
  constructor(
    @InjectRepository(CoinSettings)
    private coinSettingsRepository: Repository<CoinSettings>,
    private datasource: DataSource,
  ) {}

  async findCurent(): Promise<NullableType<CoinSettings>> {
    const curentCoinSetting = await this.coinSettingsRepository.findOne({
      where: { expired_at: MoreThan(new Date()) },
    });
    return curentCoinSetting;
  }

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<[CoinSettings[], number]> {
    const [data, count] = await this.coinSettingsRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
    return [data, count];
  }

  async updateCalculationStatus(
    coin_setting_id: number,
    payload: UpdateCalculationStatusCoinSettingDto,
    admin: Admin,
  ) {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    const coinSetting = await queryRunner.manager.findOneOrFail(CoinSettings, {
      where: { id: coin_setting_id },
      lock: { mode: 'pessimistic_write' },
    });

    const meta = getDeepDiff(
      {
        is_bundling_calculate: coinSetting.is_bundling_calculate,
        is_checkout_calculate: coinSetting.is_checkout_calculate,
      },
      {
        is_bundling_calculate:
          payload.calculation_type === CoinEventType.BUNDLING
            ? payload.status
            : coinSetting.is_bundling_calculate,
        is_checkout_calculate:
          payload.calculation_type === CoinEventType.CHECKOUT
            ? payload.status
            : coinSetting.is_checkout_calculate,
      },
    );

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return coinSetting;
    }
    try {
      await queryRunner.manager.update(
        CoinSettings,
        { id: coinSetting.id },
        {
          is_bundling_calculate:
            payload.calculation_type === CoinEventType.BUNDLING
              ? payload.status
              : coinSetting.is_bundling_calculate,
          is_checkout_calculate:
            payload.calculation_type === CoinEventType.CHECKOUT
              ? payload.status
              : coinSetting.is_checkout_calculate,
        },
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.COIN_SETTING, payload.calculation_type),
        action_type: ACTION_TYPE.UPDATE,
        meta,
        admin,
      });

      await queryRunner.commitTransaction();
      return coinSetting;
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async updateStatus(
    id: number,
    status: boolean,
    admin: Admin,
  ): Promise<CoinSettings> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const coinSetting = await queryRunner.manager.findOneOrFail(CoinSettings, {
      where: { id: id },
    });
    try {
      await queryRunner.manager.update(
        CoinSettings,
        { id: id },
        {
          is_active: status,
        },
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: `${
          status ? 'activated' : 'disactivated'
        } -> coin setting -> id=${coinSetting.id}`,
        action_type: ACTION_TYPE.UPDATE,
        admin,
      });

      await queryRunner.commitTransaction();
      return coinSetting;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async create(
    payload: CreateCoinSettingsDto,
    admin: Admin,
  ): Promise<CoinSettings> {
    const queryRunner = this.datasource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const coin_setting = await queryRunner.manager.save(
        queryRunner.manager.create(CoinSettings, {
          is_bundling_calculate: payload.is_bundling_calculate,
          is_checkout_calculate: payload.is_checkout_calculate,
          is_item_calculate: payload.is_item_calculate,
          term_and_condition: payload.term_and_condition,
          expired_at: payload.expired_at,
        }),
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.COIN_SETTING, `id=${coin_setting.id}`),
        action_type: ACTION_TYPE.CREATE,
        admin,
      });

      await queryRunner.commitTransaction();

      return coin_setting;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async findOne(
    condition: EntityCondition<CoinSettings>,
  ): Promise<NullableType<CoinSettings>> {
    return await this.coinSettingsRepository.findOne({
      where: condition,
      // relations: { coin_rewards: true },
    });
  }

  async update(
    id: number,
    payload: UpdateCoinSettingsDto,
    admin: Admin,
  ): Promise<CoinSettings> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const coinSetting = await queryRunner.manager.findOneOrFail(CoinSettings, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });

    const meta = getDeepDiff(
      { term_and_condition: coinSetting.term_and_condition },
      { term_and_condition: payload.term_and_condition },
    );
    try {
      await queryRunner.manager.update(
        CoinSettings,
        { id: coinSetting.id },
        {
          term_and_condition: payload.term_and_condition,
        },
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.COIN_SETTING, `id=${coinSetting.id}`),
        action_type: ACTION_TYPE.UPDATE,
        meta,
        admin,
      });
      await queryRunner.commitTransaction();
      return coinSetting;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async deleteLeaderboard(id: number, admin: Admin): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    const coinSetting = await queryRunner.manager.findOneOrFail(CoinSettings, {
      where: { id: id },
    });
    try {
      await queryRunner.manager.delete(CoinSettings, { id: coinSetting.id });
      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(ModuleName.COIN_SETTING, `id=${coinSetting.id}`),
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
