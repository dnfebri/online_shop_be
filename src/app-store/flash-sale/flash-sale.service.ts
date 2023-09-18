import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FlashSale } from 'src/entities/flash-sale.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { LessThan, MoreThan, Repository } from 'typeorm';

@Injectable()
export class FlashSaleService {
  constructor(
    @InjectRepository(FlashSale)
    private flashSaleRepository: Repository<FlashSale>,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<FlashSale[]> {
    const now = new Date();

    return await this.flashSaleRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      where: {
        start: LessThan(now),
        end: MoreThan(now),
        margin_stock: MoreThan(0),
      },
      relations: { product: true },
    });
  }

  findOne(
    fields: EntityCondition<FlashSale>,
  ): Promise<NullableType<FlashSale>> {
    return this.flashSaleRepository.findOne({
      where: fields,
    });
  }
}
