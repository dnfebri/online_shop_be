import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from 'src/entities/product.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { Repository } from 'typeorm';
import { FilterProductDto } from './dto/filter-product.dto';
import { CategoryService } from '../category/category.service';
import { EntityCondition } from 'src/shared/types/entity-condition.type';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    private readonly categoryService: CategoryService,
  ) {}

  findOne(fields: EntityCondition<Product>): Promise<NullableType<Product>> {
    return this.productRepository.findOne({
      where: fields,
      relations: {
        flash_sale: true,
      },
    });
  }

  async findOneBySlug(slug: string): Promise<NullableType<any>> {
    const product = await this.productRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.variants', 'variants')
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.sub_category', 'sub_category')
      .leftJoinAndSelect('product.sub_sub_category', 'sub_sub_category')
      .leftJoinAndSelect(
        'product.flash_sale',
        'flash_sale',
        'flash_sale.start < :now AND flash_sale.end > :now AND margin_stock > 0',
        { now: new Date() },
      )
      .where('product.slug = :slug', { slug: slug })
      .getOne();

    if (!product) {
      throw new BadRequestException('Product not found');
    }

    // const categories = await this.categoryService.rootTree(product.category.id);

    // Object.assign(product, { categories });

    return product;
  }

  async findFiltered(
    filter: Partial<FilterProductDto>,
  ): Promise<[Product[], number]> {
    const page = filter.page ?? 1;
    const limit = filter.limit ?? 10;

    const product = this.productRepository
      .createQueryBuilder('product')
      .where('product.is_active = 1')
      .leftJoinAndSelect(
        'product.flash_sale',
        'flash_sale',
        'flash_sale.start < :now AND flash_sale.end > :now AND margin_stock > 0',
        { now: new Date() },
      )
      .select([
        'product.id',
        'product.slug',
        'product.imgs',
        'product.name',
        'product.stock',
        'product.price',
        'flash_sale.id',
        'flash_sale.start',
        'flash_sale.end',
        'flash_sale.price',
        'flash_sale.discount_price',
        'flash_sale.discount',
        'flash_sale.margin_stock',
      ])
      .skip((page - 1) * limit)
      .take(limit);

    if (filter.search) {
      // const keywords = filter.search.replace(/[^0-9a-zA-Z ]/g, '').split(' ');

      // if (keywords.length > 1) {
      //   keywords.forEach((keyword: string) => {
      //     product.andWhere('product.name REGEXP :keyword', {
      //       keyword: `\\b${keyword}\\b`,
      //     });
      //   });
      // } else {
      // }
      product.andWhere('product.name LIKE :keyword', {
        keyword: `%${filter.search}%`,
      });
    }

    // if (filter.category_id) {
    //   const categoryIds = (
    //     await this.categoryService.nestedTree(filter.category_id)
    //   ).map((res) => res.id);
    //   product.andWhere('product.category_id IN (:...categoryIds)', {
    //     categoryIds: categoryIds,
    //   });
    // }

    if (filter.category_id) {
      product.andWhere('product.category_id = :category_id', {
        category_id: filter.category_id,
      });
    }

    if (filter.sub_category_id) {
      product.andWhere('product.sub_category_id = :sub_category_id', {
        sub_category_id: filter.sub_category_id,
      });
    }

    if (filter.sub_sub_category_id) {
      product.andWhere('product.sub_sub_category_id = :sub_sub_category_id', {
        sub_sub_category_id: filter.sub_sub_category_id,
      });
    }

    if (filter.pmin) {
      product.andWhere('product.price >= :pmin', { pmin: filter.pmin });
    }

    if (filter.pmax) {
      product.andWhere('product.price <= :pmax', { pmax: filter.pmax });
    }

    if (filter.ob == 2) {
      product.orderBy('product.price', 'ASC');
    } else if (filter.ob == 3) {
      product.orderBy('product.price', 'DESC');
    } else {
      product.orderBy('product.id', 'DESC');
    }

    const [data, count] = await product.getManyAndCount();

    return [data, count];
  }
}
