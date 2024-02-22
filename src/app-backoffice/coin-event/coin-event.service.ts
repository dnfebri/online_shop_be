import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CoinEvent } from 'src/entities/coin-event.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { DataSource, Repository } from 'typeorm';
import { CreateCoinEventDTO } from './dto/create-coin-event.dto';
import { CoinSettingsService } from '../coin-settings/coin-settings.service';
import { FileService } from 'src/core/file/file.service';
import { ErrorException } from 'src/shared/exceptions/error.exception';
import { UpdateCoinEventDTO } from './dto/update-coin-event.dto';
import { CoinEventType } from 'src/enums/coin.enum';
import {
  createLog,
  deleteLog,
  updateLog,
} from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { Admin } from 'src/entities/admin.entity';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';
import * as deepDiffLib from 'deep-diff';

@Injectable()
export class CoinEventService {
  constructor(
    @InjectRepository(CoinEvent)
    private coinEventRepository: Repository<CoinEvent>,
    private coinSettingService: CoinSettingsService,
    private fileService: FileService,
    private readonly datasource: DataSource,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<[CoinEvent[], number]> {
    return await this.coinEventRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  async findCurent(
    condition: EntityCondition<CoinEvent>,
  ): Promise<CoinEvent[]> {
    const cur = await this.coinEventRepository.find({ where: condition });
    if (!cur) throw new NotFoundException();
    return cur;
  }

  async findOne(
    condition: EntityCondition<CoinEvent>,
  ): Promise<NullableType<CoinEvent>> {
    return await this.coinEventRepository.findOne({ where: condition });
  }

  async create(payload: CreateCoinEventDTO, admin: Admin): Promise<CoinEvent> {
    const coin_setting = await this.coinSettingService.findCurent();
    if (!coin_setting || coin_setting == null)
      throw new ErrorException({ msg: 'There is no coin setting active.' });
    if (!payload.banner) {
      throw new ErrorException({ msg: 'Need minimum 1 banner' });
    }
    const coin_level: { [key: string]: number } = {};
    if (!payload.coin_level) delete payload.coin_level;
    if (!payload.minimum_checkout) delete payload.minimum_checkout;

    if (payload.coin_level) {
      const coinLevelArray: string[] = String(payload.coin_level).split(',');

      for (let i = 0; i <= payload.margin_level; i++) {
        Object.assign(coin_level, {
          [`lvl${i}`]: coinLevelArray[i],
        });
      }
    }
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const banner = (
        await this.fileService.upload(payload.banner, 'events/coin/banner', {
          width: 1000,
          height: 500,
        })
      ).key;
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(CoinEvent, {
          ...payload,
          coin_setting,
          banner,
          coin_level,
        }),
      );
      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(
          ModuleName.COIN_EVENT,
          payload.type + `-id=${coin_setting.id}`,
        ),
        action_type: ACTION_TYPE.CREATE,
        admin,
      });
      await queryRunner.commitTransaction();
      return res;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async updateCurentBundling(
    payload: UpdateCoinEventDTO,
    coin_setting_id: number,
    admin: Admin,
  ): Promise<CoinEvent> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const eventBundling = await queryRunner.manager.findOneOrFail(CoinEvent, {
      where: {
        coin_setting: { id: coin_setting_id },
        type: CoinEventType.BUNDLING,
      },
      lock: { mode: 'pessimistic_write' },
    });
    const deepDiff = getDeepDiff(
      {
        margin_level: +eventBundling.margin_level,
        is_referral_only: eventBundling.is_referral_only,
        is_user_only: eventBundling.is_user_only,
        is_both: eventBundling.is_both,
      },
      {
        margin_level: +payload.margin_level,
        is_referral_only: payload.is_referral_only,
        is_user_only: payload.is_user_only,
        is_both: payload.is_both,
      },
    );

    if (Object.values(deepDiff).length <= 0) {
      await queryRunner.rollbackTransaction();
      return eventBundling;
    }

    try {
      if (payload.banner) {
        if (eventBundling.banner != null) {
          await this.fileService.deleteImage(eventBundling.banner);
        }
        eventBundling.banner = (
          await this.fileService.upload(payload.banner, 'events/coin/banner', {
            width: 1000,
            height: 500,
          })
        ).key;
      }
      await queryRunner.manager.update(
        CoinEvent,
        { coin_setting: { id: coin_setting_id }, type: CoinEventType.BUNDLING },
        {
          margin_level: payload.margin_level,
          is_referral_only: payload.is_referral_only,
          is_user_only: payload.is_user_only,
          is_both: payload.is_both,
        },
      );
      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(
          ModuleName.COIN_EVENT,
          payload.type + `-id=${eventBundling.id}`,
        ),
        meta: deepDiff,
        action_type: ACTION_TYPE.UPDATE,
        admin,
      });
      await queryRunner.commitTransaction();
      return eventBundling;
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async updateCurentCheckout(
    payload: UpdateCoinEventDTO,
    coin_setting_id: number,
    admin: Admin,
  ): Promise<CoinEvent> {
    if (!payload.minimum_checkout) throw new BadRequestException();
    const coin_level: { [key: number]: string } = {};

    const coinLevelArray: string[] = String(payload.coin_level).split(',');

    if (payload.coin_level)
      for (let i = 0; i < payload.coin_level.length; i++) {
        Object.assign(coin_level, {
          [`lvl${i}`]: coinLevelArray[i],
        });
      }

    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    const eventCheckout = await queryRunner.manager.findOneOrFail(CoinEvent, {
      where: {
        coin_setting: { id: coin_setting_id },
        type: CoinEventType.CHECKOUT,
      },
      lock: { mode: 'pessimistic_write' },
    });

    const deepDiff = getDeepDiff(
      {
        margin_level: +eventCheckout.margin_level,
        minimum_checkout: +eventCheckout.minimum_checkout,
        is_referral_only: eventCheckout.is_referral_only,
        is_user_only: eventCheckout.is_user_only,
        is_both: eventCheckout.is_both,
      },
      {
        margin_level: +payload.margin_level,
        minimum_checkout: +payload.minimum_checkout,
        is_referral_only: payload.is_referral_only,
        is_user_only: payload.is_user_only,
        is_both: payload.is_both,
      },
    );
    if (payload.coin_level) {
      const coin_level_deepDiff: any[] = deepDiffLib(
        eventCheckout.coin_level,
        coin_level,
      );
      if (coin_level_deepDiff) {
        const meta = coin_level_deepDiff.map((value) => {
          return { [value.path[0]]: `${value.lhs} -> ${value.rhs}` };
        });
        const combinedMeta = meta.reduce((acc, currentValue) => {
          return { ...acc, ...currentValue };
        }, {});
        Object.assign(deepDiff, {
          coin_level: combinedMeta,
        });
      }
    }
    if (Object.values(deepDiff).length <= 0) {
      await queryRunner.rollbackTransaction();
      return eventCheckout;
    }
    try {
      if (payload.banner) {
        if (eventCheckout.banner != null) {
          await this.fileService.deleteImage(eventCheckout.banner);
        }
        eventCheckout.banner = (
          await this.fileService.upload(payload.banner, 'events/coin/banner', {
            width: 1000,
            height: 500,
          })
        ).key;
      }
      await queryRunner.manager.update(
        CoinEvent,
        {
          coin_setting: { id: coin_setting_id },
          type: CoinEventType.CHECKOUT,
        },
        {
          margin_level: +payload.margin_level,
          minimum_checkout: +payload.minimum_checkout,
          is_referral_only: payload.is_referral_only,
          is_user_only: payload.is_user_only,
          is_both: payload.is_both,
          coin_level: coin_level,
        },
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(
          ModuleName.COIN_EVENT,
          eventCheckout.type + `-id=${eventCheckout.id}`,
        ),
        meta: deepDiff,
        action_type: ACTION_TYPE.UPDATE,
        admin,
      });
      await queryRunner.commitTransaction();
      return eventCheckout;
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async delete(id: number, admin: Admin): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const coinEvent = await queryRunner.manager.findOneOrFail(CoinEvent, {
      where: { id: id },
    });
    try {
      await queryRunner.manager.delete(CoinEvent, { id: coinEvent.id });
      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(
          ModuleName.COIN_EVENT,
          coinEvent.type + `-id=${coinEvent.id}`,
        ),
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
    await this.coinEventRepository.delete(id);
  }
}
