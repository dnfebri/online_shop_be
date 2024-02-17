import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CoinRewardCategory } from 'src/entities/coin-reward-category.entity';
import { DataSource, Repository } from 'typeorm';
import { CreateCoinRewardCategoryDTO } from './dto/create-coin-reward-category.dto';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { ErrorException } from 'src/shared/exceptions/error.exception';
import { FileService } from 'src/core/file/file.service';
import {
  createLog,
  deleteLog,
  updateLog,
} from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { Admin } from 'src/entities/admin.entity';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';

@Injectable()
export class CoinRewardCategoryService {
  constructor(
    @InjectRepository(CoinRewardCategory)
    private coinRewardCategoryRepository: Repository<CoinRewardCategory>,
    private fileService: FileService,
    private readonly datasource: DataSource,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<[CoinRewardCategory[], number]> {
    const [data, count] = await this.coinRewardCategoryRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
    return [data, count];
  }

  async create(
    payload: CreateCoinRewardCategoryDTO,
    admin: Admin,
  ): Promise<CoinRewardCategory> {
    if (!payload.icon)
      throw new ErrorException({ icon: 'Need minimum 1 icon' });
    const iconPath = (
      await this.fileService.upload(payload.icon, 'events/coin/reward-category')
    ).key;
    delete payload.icon;

    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(CoinRewardCategory, {
          name: payload.name,
          icon: iconPath,
        }),
      );
      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.COIN_REWARD_CATEGORY, res.name),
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

  async findOne(
    condition: EntityCondition<CoinRewardCategory>,
  ): Promise<NullableType<CoinRewardCategory>> {
    return await this.coinRewardCategoryRepository.findOne({
      where: condition,
    });
  }

  async update(
    id: number,
    payload: CreateCoinRewardCategoryDTO,
    admin: Admin,
  ): Promise<CoinRewardCategory> {
    let imgPath: string | undefined;
    if (payload.icon)
      imgPath = (
        await this.fileService.upload(
          payload.icon,
          'events/coin/reward-category',
        )
      ).key;
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const res = await queryRunner.manager.findOneOrFail(CoinRewardCategory, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });
    const meta = getDeepDiff(
      {
        name: payload.name,
        icon: imgPath ? imgPath : res.icon,
      },
      {
        name: res.name,
        icon: res.icon,
      },
    );
    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return res;
    }
    try {
      await queryRunner.manager.update(
        CoinRewardCategory,
        { id: id },
        {
          name: payload.name,
          icon: imgPath ? imgPath : res.icon,
        },
      );
      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.COIN_REWARD_CATEGORY, res.name),
        action_type: ACTION_TYPE.UPDATE,
        meta,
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

  async delete(id: number, admin: Admin): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const coinRewardCategory = await queryRunner.manager.findOneOrFail(
      CoinRewardCategory,
      {
        where: { id: id },
      },
    );
    try {
      await queryRunner.manager.delete(CoinRewardCategory, {
        id: coinRewardCategory.id,
      });
      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(
          ModuleName.COIN_REWARD_CATEGORY,
          coinRewardCategory.name,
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
    // await this.coinRewardCategoryRepository.delete(id);
  }
}
