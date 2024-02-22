import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-categories.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { UpdateCategoryDto } from './dto/update-categories.dto';
import { Category } from 'src/entities/category.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import {
  createLog,
  deleteLog,
  updateLog,
} from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { Admin } from 'src/entities/admin.entity';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
    private readonly datasource: DataSource,
  ) {}

  async create(data: CreateCategoryDto, admin: Admin): Promise<Category> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(Category, { name: data.name }),
      );
      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.CATEGORY, res.name),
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

  async getLastNestedCategory(): Promise<Category[]> {
    return await this.categoriesRepository
      .createQueryBuilder('category')
      .leftJoin('category.childrens', 'children')
      .where('children.id IS NULL')
      .select(['category.id', 'category.name'])
      .getMany();
  }

  async fillterCategoriesByName(
    context: string,
  ): Promise<NullableType<Category[]>> {
    try {
      const category = await this.categoriesRepository
        .createQueryBuilder('category')
        .where('category.name like :name', { name: `%${context}%` })
        .getMany();
      if (!category) throw new NotFoundException();
      return category;
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findAll(): Promise<Category[]> {
    try {
      const res = await this.categoriesRepository.find();
      return res;
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<Category[]> {
    try {
      return await this.categoriesRepository.find({
        // relations: {
        //   parent: true,
        // },
        // select: { parent: { id: true, name: true } },
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findOne(condition: EntityCondition<Category>): Promise<Category> {
    const category = await this.categoriesRepository.findOne({
      where: condition,
      // select: { parent: { id: true, name: true } },
      // relations: {
      //   parent: true,
      // },
    });
    if (!category) {
      throw new NotFoundException('Cant find category');
    }
    return category;
  }

  async update(
    id: number,
    data: UpdateCategoryDto,
    admin: Admin,
  ): Promise<Category> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    const category = await queryRunner.manager.findOneOrFail(Category, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });

    const deepDeef = getDeepDiff({ name: category.name }, { name: data.name });
    if (Object.values(deepDeef).length <= 0) {
      await queryRunner.rollbackTransaction();
      return category;
    }

    try {
      await queryRunner.manager.update(
        Category,
        { id: category.id },
        { name: data.name },
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.CATEGORY, category.name),
        action_type: ACTION_TYPE.UPDATE,
        meta: deepDeef,
        admin,
      });

      await queryRunner.commitTransaction();
      return category;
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
    const category = await queryRunner.manager.findOneOrFail(Category, {
      where: { id: +id },
      lock: { mode: 'pessimistic_write' },
    });
    try {
      await queryRunner.manager.delete(Category, { id: id });
      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(ModuleName.CATEGORY, category.name),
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
