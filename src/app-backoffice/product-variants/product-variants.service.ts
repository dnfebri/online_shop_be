import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { CreateProductVariantDto } from './dto/create-product-variants.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Variant } from 'src/entities/variant.entity';

@Injectable()
export class ProductVariantsService {
  constructor(
    @InjectRepository(Variant)
    private pVariantsRepository: Repository<Variant>,
  ) {}

  findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<Variant[]> {
    return this.pVariantsRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  findById(
    condition: EntityCondition<Variant>,
  ): Promise<NullableType<Variant>> {
    return this.pVariantsRepository.findOne({
      where: condition,
      relations: ['product'],
    });
  }

  create(data: CreateProductVariantDto): Promise<Variant> {
    return this.pVariantsRepository.save(this.pVariantsRepository.create(data));
  }

  async update(data: DeepPartial<Variant>, id: number): Promise<Variant> {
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

  async softDelete(id: number): Promise<void> {
    await this.pVariantsRepository.softDelete(id);
  }
}
