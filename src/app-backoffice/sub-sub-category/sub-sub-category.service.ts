import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { CreateSubSubCategoryDto } from './dto/create-sub-sub-categories.dto';
import { SubSubCategory } from 'src/entities/sub-sub-category.entity';
import { UpdateSubSubCategoryDto } from './dto/update-sub-sub-categories.dto';
import { SubCategoryService } from '../sub-category/sub-category.service';
import { NullableType } from 'src/shared/types/nullable.type';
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
export class SubSubCategoryService {
  constructor(
    @InjectRepository(SubSubCategory)
    private subSubCategoryRepository: Repository<SubSubCategory>,
    private subCategoryService: SubCategoryService,
    private datasource: DataSource,
  ) {}

  async create(
    data: CreateSubSubCategoryDto,
    admin: Admin,
  ): Promise<SubSubCategory> {
    const sub_category = await this.subCategoryService.findOne({
      id: data.sub_category_id,
    });
    if (!sub_category) throw new BadRequestException();

    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(SubSubCategory, {
          name: data.name,
          sub_category,
        }),
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.SUB_SUB_CATEGORY, res.name),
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

  async findManyWithPagination(
    filter: IPaginationOptions,
  ): Promise<SubSubCategory[]> {
    try {
      return await this.subSubCategoryRepository.find({
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
        relations: {
          sub_category: true,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findAll(sub_category_id: number): Promise<SubSubCategory[]> {
    try {
      return await this.subSubCategoryRepository.find({
        where: {
          sub_category: { id: sub_category_id },
        },
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async fillterSubSubCategoriesByName(
    context: string,
  ): Promise<NullableType<SubSubCategory[]>> {
    try {
      const sub_sub_category = await this.subSubCategoryRepository
        .createQueryBuilder('sub_sub_category')
        .where('sub_sub_category.name like :name', { name: `%${context}%` })
        .getMany();
      if (!sub_sub_category) throw new NotFoundException();
      return sub_sub_category;
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findOne(
    condition: EntityCondition<SubSubCategory>,
  ): Promise<SubSubCategory> {
    const sub_sub_category = await this.subSubCategoryRepository.findOne({
      where: condition,
      relations: {
        sub_category: true,
      },
    });
    if (!sub_sub_category) {
      throw new NotFoundException('Cant find sub_sub_category');
    }
    return sub_sub_category;
  }

  async update(
    id: number,
    data: UpdateSubSubCategoryDto,
    admin: Admin,
  ): Promise<SubSubCategory> {
    const sub_category = await this.subCategoryService.findOne({
      id: data.sub_category_id,
    });
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const sub_sub_category = await queryRunner.manager.findOneOrFail(
      SubSubCategory,
      {
        where: { id: id },
        relations: { sub_category: true },
        lock: { mode: 'pessimistic_write' },
      },
    );

    const meta = getDeepDiff(
      {
        name: sub_sub_category.name,
        parent: sub_sub_category.sub_category?.name,
      },
      { name: data.name, parent: sub_category.name },
    );

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return sub_sub_category;
    }

    try {
      sub_sub_category.name = data.name;
      sub_sub_category.sub_category = sub_category;

      const res = await queryRunner.manager.save(sub_sub_category);

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.SUB_SUB_CATEGORY, sub_sub_category.name),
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

  async softDelete(id: string, admin: Admin): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const sub_sub_category = await queryRunner.manager.findOneOrFail(
      SubSubCategory,
      {
        where: { id: +id },
      },
    );
    try {
      await queryRunner.manager.delete(SubSubCategory, {
        id: sub_sub_category.id,
      });
      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(ModuleName.SUB_SUB_CATEGORY, sub_sub_category.name),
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
