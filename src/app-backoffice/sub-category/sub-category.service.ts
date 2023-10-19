import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { CreateSubCategoryDto } from './dto/create-sub-categories.dto';
import { SubCategory } from 'src/entities/sub-category.entity';
import { UpdateSubCategoryDto } from './dto/update-sub-categories.dto';
import { CategoriesService } from '../categories/categories.service';
import { NullableType } from 'src/shared/types/nullable.type';

@Injectable()
export class SubCategoryService {
  constructor(
    @InjectRepository(SubCategory)
    private subCategoryRepository: Repository<SubCategory>,
    private categoryService: CategoriesService,
  ) {}

  async create(data: CreateSubCategoryDto): Promise<SubCategory> {
    const category = await this.categoryService.findOne({
      id: data.category_id,
    });
    return await this.subCategoryRepository.save(
      this.subCategoryRepository.create({ ...data, category }),
    );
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

  async update(id: number, data: UpdateSubCategoryDto): Promise<SubCategory> {
    const subCategory = await this.findOne({ id });
    subCategory.name = data.name;
    subCategory.category = await this.categoryService.findOne({
      id: data.category_id,
    });
    return await subCategory.save();
  }

  async softDelete(id: string): Promise<void> {
    try {
      await this.subCategoryRepository.delete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
