import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Categories } from './entities/categories.entity';
import { Repository } from 'typeorm';
import { CreateCategoryDto } from './dto/create-categories.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { UpdateCategoryDto } from './dto/update-categories.dto';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectRepository(Categories)
    private categoriesRepository: Repository<Categories>,
  ) {}

  async create(data: CreateCategoryDto): Promise<Categories> {
    try {
      return await this.categoriesRepository.save(
        this.categoriesRepository.create(data),
      );
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<Categories[]> {
    try {
      return await this.categoriesRepository.find({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findById(
    condition: EntityCondition<Categories>,
  ): Promise<NullableType<Categories>> {
    const category = await this.categoriesRepository.findOne({
      where: condition,
    });
    if (!category) {
      throw new ConflictException('cant find category');
    }
    return await this.categoriesRepository.findOne({
      where: condition,
      relations: ['products'],
    });
  }

  async update(data: UpdateCategoryDto, id: string): Promise<Categories> {
    try {
      return await this.categoriesRepository.save(
        this.categoriesRepository.create({
          id,
          ...data,
        }),
      );
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async softDelete(id: string): Promise<void> {
    try {
      await this.categoriesRepository.softDelete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
