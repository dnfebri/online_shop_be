import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { CreateSubSubCategoryDto } from './dto/create-sub-sub-categories.dto';
import { SubSubCategory } from 'src/entities/sub-sub-category.entity';
import { UpdateSubSubCategoryDto } from './dto/update-sub-sub-categories.dto';
import { SubCategoryService } from '../sub-category/sub-category.service';
import { NullableType } from 'src/shared/types/nullable.type';

@Injectable()
export class SubSubCategoryService {
  constructor(
    @InjectRepository(SubSubCategory)
    private subSubCategoryRepository: Repository<SubSubCategory>,
    private subCategoryService: SubCategoryService,
  ) {}

  async create(data: CreateSubSubCategoryDto): Promise<SubSubCategory> {
    const sub_category = await this.subCategoryService.findOne({
      id: data.sub_category_id,
    });
    return await this.subSubCategoryRepository.save(
      this.subSubCategoryRepository.create({ ...data, sub_category }),
    );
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
  ): Promise<SubSubCategory> {
    const SubSubCategory = await this.findOne({ id });
    SubSubCategory.name = data.name;
    SubSubCategory.sub_category = await this.subCategoryService.findOne({
      id: data.sub_category_id,
    });
    return await SubSubCategory.save();
  }

  async softDelete(id: string): Promise<void> {
    try {
      await this.subSubCategoryRepository.delete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
