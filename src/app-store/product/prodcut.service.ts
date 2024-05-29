import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from 'src/entities/product.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { Repository } from 'typeorm';
import { FilterProductDto } from './dto/filter-product.dto';
import { EntityCondition } from 'src/shared/types/entity-condition.type';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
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
        // 'flash_sale.discount',
        'flash_sale.margin_stock',
      ])
      .skip((page - 1) * limit)
      .take(limit);

    if (filter.search) {
      product.andWhere('product.name LIKE :keyword', {
        keyword: `%${filter.search}%`,
      });
    }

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

  async findFilteredV2(
    filter: Partial<FilterProductDto>,
  ): Promise<[Product[], number]> {
    const page = filter.page ?? 1;
    const limit = filter.limit ?? 10;

    const data = await this.productRepository.query(`
      SELECT p.id, p.name, p.slug, p.imgs, p.price, p.stock,
      CASE WHEN f.id IS NOT NULL THEN
      JSON_ARRAY(
        JSON_OBJECT(
          'id', f.id,
          'start', f.start,
          'end', f.end,
          'price', f.price,
          'margin_stock', f.margin_stock,
          'discount_price', f.discount_price
        )
      ) ELSE JSON_ARRAY() 
      END as flash_sale,
      sold_amount
      FROM product p
      LEFT JOIN (
        SELECT product_id, SUM(qty) AS sold_amount
        FROM order_item
        GROUP BY product_id
      ) AS oi
      ON p.id = oi.product_id
      LEFT JOIN (
        SELECT * FROM flash_sale
        WHERE flash_sale.start < now()  
        AND flash_sale.end > now() 
        AND flash_sale.margin_stock > 0
      ) f ON p.id = f.product_id
      WHERE p.is_active = 1 AND p.stock > 0
      ${
        filter.search
          ? 'AND p.name LIKE "%' + filter.search.toString() + '%"'
          : ''
      }
      ${filter.category_id ? 'AND p.category_id = ' + filter.category_id : ''}
      ${
        filter.sub_category_id
          ? 'AND p.sub_category_id = ' + filter.sub_category_id
          : ''
      }
      ${
        filter.sub_sub_category_id
          ? 'AND p.sub_sub_category_id = ' + filter.sub_sub_category_id
          : ''
      }
      ${filter.pmin ? 'AND p.price >= ' + filter.pmin : ''}
      ${filter.pmax ? 'AND p.price <= ' + filter.pmax : ''}
      ORDER BY ${
        filter.ob == 2
          ? 'p.price ASC'
          : filter.ob == 3
          ? 'p.price DESC'
          : 'p.id DESC'
      }
      LIMIT ${limit} OFFSET ${(page - 1) * limit};
    `);

    const count = await this.productRepository.query(`
      SELECT COUNT(*) AS 'count'
      FROM product p
      WHERE p.is_active = 1
      ${
        filter.search
          ? 'AND p.name LIKE "%' + filter.search.toString() + '%"'
          : ''
      }
      ${filter.category_id ? 'AND p.category_id = ' + filter.category_id : ''}
      ${
        filter.sub_category_id
          ? 'AND p.sub_category_id = ' + filter.sub_category_id
          : ''
      }
      ${
        filter.sub_sub_category_id
          ? 'AND p.sub_sub_category_id = ' + filter.sub_sub_category_id
          : ''
      }
      ${filter.pmin ? 'AND p.price >= ' + filter.pmin : ''}
      ${filter.pmax ? 'AND p.price <= ' + filter.pmax : ''}
      ORDER BY ${
        filter.ob == 2
          ? 'p.price ASC'
          : filter.ob == 3
          ? 'p.price DESC'
          : 'p.id ASC'
      };
    `);

    return [data, +count[0].count];
  }

  async findIn(fields: EntityCondition<Product>): Promise<Product[]> {
    return await this.productRepository.find({
      where: fields,
    });
  }
}
