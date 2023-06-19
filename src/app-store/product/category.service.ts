import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from 'src/entities/product.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { Repository } from 'typeorm';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
  ) {}

  async findOne(id: number): Promise<NullableType<Product>> {
    return await this.productRepository.findOne({
      where: { id },
    });
  }

  async findOneBySlug(slug: string): Promise<NullableType<Product>> {
    return await this.productRepository.findOneBy({ slug: slug });
  }

  async findFiltered(filter: any): Promise<Product[]> {
    const product = this.productRepository
      .createQueryBuilder('product')
      .where('is_active = 1');

    if (filter.search) {
      const keywords = filter.search.replace(/[^a-zA-Z ]/g, '').split(' ');

      if (keywords.length > 1) {
        keywords.forEach((keyword: string) => {
          product.andWhere('product.name REGEXP \\b:keyword\\b', {
            keyword: keyword,
          });
        });
      } else {
        product.andWhere('product.name LIKE %:keyword%', { keyword: keywords });
      }
    }

    if (filter.pmin) {
      product.andWhere('product.price >= :pmin', { pmin: filter.pmin });
    }

    if (filter.pmax) {
      product.andWhere('product.price <= :pmax', { pmin: filter.pmax });
    }

    const ob = filter.ob;

    if (ob == 2) {
      product.orderBy('price', 'ASC');
    } else if (ob == 3) {
      product.orderBy('price', 'DESC');
    } else {
      product.orderBy('id', 'DESC');
    }

    return product.getMany();
  }
}
