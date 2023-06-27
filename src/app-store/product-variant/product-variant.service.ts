import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductVariant } from 'src/entities/product-variant.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { Repository } from 'typeorm';

@Injectable()
export class ProductVariantService {
  constructor(
    @InjectRepository(ProductVariant)
    private productVariantRepository: Repository<ProductVariant>,
  ) {}

  findOne(
    fields: EntityCondition<ProductVariant>,
  ): Promise<NullableType<ProductVariant>> {
    return this.productVariantRepository.findOne({
      where: fields,
    });
  }

  count(
    fields: EntityCondition<ProductVariant>,
  ): Promise<NullableType<number>> {
    return this.productVariantRepository.count({
      where: fields,
    });
  }
}
