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
import { CreateSubCategoryDto } from './dto/create-sub-categories.dto';
import { SubCategory } from 'src/entities/sub-category.entity';
import { UpdateSubCategoryDto } from './dto/update-sub-categories.dto';
import { CategoriesService } from '../categories/categories.service';
import { NullableType } from 'src/shared/types/nullable.type';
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

@Injectable()
export class SubCategoryService {
  constructor(
    @InjectRepository(SubCategory)
    private subCategoryRepository: Repository<SubCategory>,
    private categoryService: CategoriesService,
    private datasource: DataSource,
  ) {}

  async create(data: CreateSubCategoryDto, admin: Admin): Promise<SubCategory> {
    const category = await this.categoryService.findOne({
      id: data.category_id,
    });

    if (!category) throw new BadRequestException();

    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(SubCategory, {
          name: data.name,
          category,
        }),
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.SUB_CATEGORY, res.name),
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
  ): Promise<SubCategory[]> {
    try {
      return await this.subCategoryRepository.find({
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
        relations: {
          category: true,
        },
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findAll(category_id: number): Promise<SubCategory[]> {
    try {
      return await this.subCategoryRepository.find({
        where: {
          category: { id: category_id },
        },
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async fillterSubCategoriesByName(
    context: string,
  ): Promise<NullableType<SubCategory[]>> {
    try {
      const sub_category = await this.subCategoryRepository
        .createQueryBuilder('sub_category')
        .where('sub_category.name like :name', { name: `%${context}%` })
        .getMany();
      if (!sub_category) throw new NotFoundException();
      return sub_category;
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findAllSub(): Promise<SubCategory[]> {
    try {
      return await this.subCategoryRepository.find();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findOne(condition: EntityCondition<SubCategory>): Promise<SubCategory> {
    const sub_category = await this.subCategoryRepository.findOne({
      where: condition,
      relations: {
        category: true,
      },
    });
    if (!sub_category) {
      throw new NotFoundException('Cant find sub_category');
    }
    return sub_category;
  }

  async update(
    id: number,
    data: UpdateSubCategoryDto,
    admin: Admin,
  ): Promise<SubCategory> {
    const category = await this.categoryService.findOne({
      id: data.category_id,
    });

    if (!category) throw new BadRequestException();
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const sub_category = await queryRunner.manager.findOneOrFail(SubCategory, {
      where: { id: id },
      relations: { category: true },
      lock: { mode: 'pessimistic_write' },
    });

    const meta = getDeepDiff(
      { name: sub_category.name, parent: sub_category.category?.name },
      { name: data.name, parent: category.name },
    );

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return sub_category;
    }

    try {
      sub_category.name = data.name;
      sub_category.category = category;

      const res = await queryRunner.manager.save(sub_category);

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.SUB_CATEGORY, sub_category.name),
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
    const sub_category = await queryRunner.manager.findOneOrFail(SubCategory, {
      where: { id: +id },
    });
    try {
      await queryRunner.manager.delete(SubCategory, { id: sub_category.id });
      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(ModuleName.SUB_CATEGORY, sub_category.name),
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
