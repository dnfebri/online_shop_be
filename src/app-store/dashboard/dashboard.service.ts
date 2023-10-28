import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from 'src/entities/product.entity';
import { Repository } from 'typeorm';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Product) private productRepository: Repository<Product>,
  ) {}

  async findProductBestSelling(limit: number) {
    const query = `
      SELECT p.id, p.name, p.slug, p.imgs, p.price, 
      CASE WHEN f.id IS NOT NULL THEN
      JSON_ARRAY(
        JSON_OBJECT(
          'id', f.id,
          'start', f.start,
          'end', f.end,
          'price', f.price,
          'discount', f.discount,
          'margin_stock', f.margin_stock,
          'discount_price', f.discount_price
        )
      ) ELSE JSON_ARRAY() 
      END as flash_sale,
      purchase_amount
      FROM product p
      LEFT JOIN (
        SELECT product_id, COUNT(id) AS purchase_amount
        FROM order_item
        GROUP BY product_id
      ) AS subQuery
      ON p.id = subQuery.product_id
      LEFT JOIN (
        SELECT * FROM flash_sale
        WHERE flash_sale.start < now() 
        AND flash_sale.end > now()
        AND flash_sale.margin_stock > 0
      ) f ON p.id = f.product_id
      ORDER BY purchase_amount DESC
      LIMIT ${limit};
    `;
    const order = await this.productRepository.query(query);

    return order;
  }
}
