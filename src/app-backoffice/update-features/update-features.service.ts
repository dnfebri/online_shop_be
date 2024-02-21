import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Like, Repository } from 'typeorm';
import { CreateUpdateFeaturesDto } from './dto/create-update-features.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { NullableType } from 'src/shared/types/nullable.type';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { UpdateUpdateFeaturesDto } from './dto/update-update-features.dto';
import { UpdateFeatures } from 'src/entities/update-features.entity';
import { IShortOptions } from 'src/shared/types/short-options';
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
export class UpdateFeaturesService {
  constructor(
    @InjectRepository(UpdateFeatures)
    private readonly updateFeaturesRepository: Repository<UpdateFeatures>,
    private datasource: DataSource,
  ) {}

  async create(
    payload: CreateUpdateFeaturesDto,
    admin: Admin,
  ): Promise<UpdateFeatures> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(UpdateFeatures, {
          name: payload.name,
          start: payload.start,
          end: payload.end,
          messages: payload.messages,
        }),
      );
      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.UPDATE_FEATURE, res.name),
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

  async findAllWithPagination(
    paginationOptions: IPaginationOptions,
    sort: IShortOptions,
  ): Promise<[UpdateFeatures[], number]> {
    const [data, count] = await this.updateFeaturesRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      order: { [sort.orderBy]: sort.sort },
    });
    return [data, count];
  }

  async findOne(
    condition: EntityCondition<UpdateFeatures>,
  ): Promise<NullableType<UpdateFeatures>> {
    return await this.updateFeaturesRepository.findOne({ where: condition });
  }

  async fillterBy(
    fillterBy: string,
    context: string,
    paginationOptions: IPaginationOptions,
    sort: IShortOptions,
  ): Promise<[UpdateFeatures[], number]> {
    const [data, count] = await this.updateFeaturesRepository.findAndCount({
      where: { [fillterBy]: Like(context) },
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      order: { [sort.orderBy]: sort.sort },
    });
    return [data, count];
  }

  async update(
    id: number,
    payload: UpdateUpdateFeaturesDto,
    admin: Admin,
  ): Promise<UpdateFeatures> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const updateFeature = await queryRunner.manager.findOneOrFail(
      UpdateFeatures,
      {
        where: { id: id },
        lock: { mode: 'pessimistic_write' },
      },
    );

    const meta = getDeepDiff(
      { messages: updateFeature.messages },
      { messages: payload.messages },
    );

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return updateFeature;
    }

    try {
      updateFeature.start = payload.start;
      updateFeature.end = payload.end;
      updateFeature.messages = payload.messages;
      const res = await queryRunner.manager.save(updateFeature);

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.UPDATE_FEATURE, res.name),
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
    const updateFeature = await queryRunner.manager.findOneOrFail(
      UpdateFeatures,
      {
        where: { id: id },
      },
    );
    try {
      await queryRunner.manager.delete(UpdateFeatures, {
        id: updateFeature.id,
      });

      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(ModuleName.UPDATE_FEATURE, updateFeature.name),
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
