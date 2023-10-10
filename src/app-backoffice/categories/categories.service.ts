import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-categories.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { UpdateCategoryDto } from './dto/update-categories.dto';
import { Category } from 'src/entities/category.entity';
import { NullableType } from 'src/shared/types/nullable.type';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Category)
    private categoriesRepository: Repository<Category>,
  ) {}

  async create(data: CreateCategoryDto): Promise<Category> {
    // if (data.parent_id) {
    //   data.parent = await this.findOne({
    //     id: data.parent_id,
    //   });
    // }
    return await this.categoriesRepository.save(
      this.categoriesRepository.create(data),
    );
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
      console.log('here');
      const res = await this.categoriesRepository.find();
      console.log(res);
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

  async update(id: number, data: UpdateCategoryDto): Promise<Category> {
    const category = await this.findOne({
      id,
    });
    category.name = data.name;
    // if (data.parent_id) {
    //   if (data.parent_id === category.id) {
    //     throw new ConflictException('Category have same id');
    //   }
    //   category.parent = await this.findOne({
    //     id: data.parent_id,
    //   });
    // }
    return await category.save();
  }

  async softDelete(id: string): Promise<void> {
    try {
      await this.categoriesRepository.delete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
