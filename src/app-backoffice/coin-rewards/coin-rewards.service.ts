import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CoinRewards } from 'src/entities/coin-rewards.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { DataSource, Repository } from 'typeorm';
import { CreateCoinRewardsDTO } from './dto/create-coin-rewards.dto';
import { CoinRewardCategoryService } from '../coin-reward-category/coin-reward-category.service';
import { ErrorException } from 'src/shared/exceptions/error.exception';
import { FileService } from 'src/core/file/file.service';
import { UpdateCoinRewardsDTO } from './dto/update-coin-rewards.dto';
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
export class CoinRewardsService {
  constructor(
    @InjectRepository(CoinRewards)
    private coinRewardRepository: Repository<CoinRewards>,
    private coinRewardCategoryService: CoinRewardCategoryService,
    private readonly fileService: FileService,
    private readonly datasource: DataSource,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
    category_id?: number,
  ): Promise<[CoinRewards[], number]> {
    let whereClause = {};

    if (category_id) {
      whereClause = { coin_reward_category: { id: category_id } };
    }
    return await this.coinRewardRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      where: whereClause,
    });
  }

  async findOne(
    condition: EntityCondition<CoinRewards>,
  ): Promise<NullableType<CoinRewards>> {
    return await this.coinRewardRepository.findOne({
      where: condition,
      relations: { coin_reward_category: true },
    });
  }

  async create(
    payload: CreateCoinRewardsDTO,
    admin: Admin,
  ): Promise<CoinRewards> {
    const coin_reward_category = await this.coinRewardCategoryService.findOne({
      id: payload.coin_reward_category_id,
    });

    if (!coin_reward_category) throw new BadRequestException();

    if (!payload.thumbnails) {
      throw new ErrorException({
        thumbnail: 'Need minimum 1 thumbnail',
      });
    }

    if (!payload.banners) {
      throw new ErrorException({
        banner: 'Need minimum 1 banner',
      });
    }

    const thumbnail = (
      await this.fileService.upload(
        payload.thumbnails,
        'events/coin/rewards/thumbnail',
        {
          width: 200,
          height: 100,
        },
      )
    ).key;

    const banner = (
      await this.fileService.upload(
        payload.banners,
        'events/coin/rewards/banner',
        { width: 1000, height: 500 },
      )
    ).key;

    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(CoinRewards, {
          banner,
          thumbnail,
          name: payload.name,
          minimum_coin: +payload.minimum_coin,
          item_remaining: +payload.item_remaining,
          description: payload.descriptions,
          term_and_condition: payload.term_and_condition,
          is_active: payload.is_active,
          coin_reward_category,
        }),
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.COIN_REWARD, res.name),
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

  async update(id: number, payload: UpdateCoinRewardsDTO, admin: Admin) {
    const coin_reward_category = await this.coinRewardCategoryService.findOne({
      id: payload.coin_reward_category_id,
    });

    let banner: string | undefined;
    let thumbnail: string | undefined;

    if (!coin_reward_category) throw new BadRequestException();

    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const coinReward = await queryRunner.manager.findOneOrFail(CoinRewards, {
      where: { id: id },
      relations: { coin_reward_category: true },
      lock: { mode: 'pessimistic_write' },
    });
    if (payload.banners) {
      if (coinReward.banner != null) {
        await this.fileService.deleteImage(coinReward.banner);
      }
      banner = (
        await this.fileService.upload(
          payload.banners,
          'events/coin/rewards/banner',
          { width: 1000, height: 500 },
        )
      ).key;
    }
    if (payload.thumbnails) {
      if (coinReward.thumbnail != null) {
        await this.fileService.deleteImage(coinReward.thumbnail);
      }
      thumbnail = (
        await this.fileService.upload(
          payload.thumbnails,
          'events/coin/rewards/thumbnail',
          {
            width: 200,
            height: 100,
          },
        )
      ).key;
    }
    const meta = getDeepDiff(
      {
        name: payload.name,
        minimum_coin: +payload.minimum_coin,
        description: payload.descriptions,
        term_and_condition: payload.term_and_condition,
        is_active: payload.is_active,
        coin_reward_category,
        banner: payload.banners ? banner : coinReward.banner,
        thumbnaill: payload.thumbnails ? thumbnail : coinReward.thumbnail,
      },
      {
        name: coinReward.name,
        minimum_coin: +coinReward.minimum_coin,
        description: coinReward.description,
        term_and_condition: coinReward.term_and_condition,
        is_active: coinReward.is_active,
        coin_reward_category: coinReward.coin_reward_category,
        banner: coinReward.banner,
        thumbnail: coinReward.thumbnail,
      },
    );
    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return coinReward;
    }
    try {
      await queryRunner.manager.update(
        CoinRewards,
        {
          id: coinReward.id,
        },
        {
          name: payload.name,
          minimum_coin: +payload.minimum_coin,
          description: payload.descriptions,
          term_and_condition: payload.term_and_condition,
          is_active: payload.is_active,
          coin_reward_category,
        },
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.COIN_REWARD, coinReward.name),
        action_type: ACTION_TYPE.UPDATE,
        meta,
        admin,
      });

      await queryRunner.commitTransaction();
      return coinReward;
    } catch (error) {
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
    const coinReward = await queryRunner.manager.findOneOrFail(CoinRewards, {
      where: { id: id },
    });
    try {
      await queryRunner.manager.delete(CoinRewards, { id: coinReward.id });
      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(ModuleName.COIN_REWARD, coinReward.name),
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
