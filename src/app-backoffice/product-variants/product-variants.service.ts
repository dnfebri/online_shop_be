import { ConflictException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DeepPartial, Repository } from 'typeorm';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { ProductVariant } from 'src/entities/product-variant.entity';
import { CreateProductVariantDto } from './dto/create-product-variants.dto';

@Injectable()
export class ProductVariantsService {
  constructor(
    @InjectRepository(ProductVariant)
    private pProductVariantsRepository: Repository<ProductVariant>,
  ) {}

  findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<ProductVariant[]> {
    return this.pProductVariantsRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  findById(
    condition: EntityCondition<ProductVariant>,
  ): Promise<NullableType<ProductVariant>> {
    return this.pProductVariantsRepository.findOne({
      where: condition,
      relations: ['product'],
    });
  }

  create(data: CreateProductVariantDto): Promise<ProductVariant> {
    return this.pProductVariantsRepository.save(
      this.pProductVariantsRepository.create(data),
    );
  }

  async update(
    data: DeepPartial<ProductVariant>,
    id: number,
  ): Promise<ProductVariant> {
    try {
      const admin = await this.pProductVariantsRepository.findOne({
        where: {
          id: id,
        },
      });
      if (!admin) {
        throw new ConflictException('cant find product ProductVariant');
      }
      return this.pProductVariantsRepository.save(
        this.pProductVariantsRepository.create({
          id,
          ...data,
        }),
      );
    } catch (error) {
      throw new ConflictException('');
    }
  }

  async softDelete(id: number): Promise<void> {
    await this.pProductVariantsRepository.softDelete(id);
  }
}
