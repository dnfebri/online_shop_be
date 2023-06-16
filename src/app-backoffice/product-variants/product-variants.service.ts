import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { ProductVariants } from './entities/product-variant.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { CreateProductVariantDto } from './dto/create-product-variants.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';

@Injectable()
export class ProductVariantsService {
  constructor(
    @InjectRepository(ProductVariants)
    private pVariantsRepository: Repository<ProductVariants>,
  ) {}

  findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<ProductVariants[]> {
    return this.pVariantsRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  findById(
    condition: EntityCondition<ProductVariants>,
  ): Promise<NullableType<ProductVariants>> {
    return this.pVariantsRepository.findOne({
      where: condition,
      relations: ['product'],
    });
  }

  create(data: CreateProductVariantDto): Promise<ProductVariants> {
    return this.pVariantsRepository.save(this.pVariantsRepository.create(data));
  }

  async update(
    data: DeepPartial<ProductVariants>,
    id: string,
  ): Promise<ProductVariants> {
    try {
      const admin = await this.pVariantsRepository.findOne({
        where: {
          id: id,
        },
      });
      if (!admin) {
        throw new ConflictException('cant find product variant');
      }
      return this.pVariantsRepository.save(
        this.pVariantsRepository.create({
          id,
          ...data,
        }),
      );
    } catch (error) {
      throw new ConflictException('');
    }
  }

  async softDelete(id: string): Promise<void> {
    await this.pVariantsRepository.softDelete(id);
  }
}
