import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductVariant } from 'src/entities/product-variant.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ProductVariantSeedService {
  constructor(
    @InjectRepository(ProductVariant)
    private repository: Repository<ProductVariant>,
  ) {}

  async run() {
    const countProductVariant = await this.repository.count();

    const reward = { lvl1: 10, lvl2: 5, lvl3: 3, lvl4: 2, lvl5: 1 };

    if (!countProductVariant) {
      await this.repository.save(
        this.repository.create([
          {
            img: 'assets/products/Radiator Coolant product_1fef7n.webp',
            sku: undefined,
            name: 'Radiator Coolant 1 Liter',
            stock: 100,
            price: 55000,
            weight: 1000,
            height: 5,
            width: 5,
            length: 5,
            reward: reward,
            product: { id: 21 },
          },
          {
            img: 'assets/products/Radiator Coolant 5 lt product_quli74.webp',
            sku: undefined,
            name: 'Radiator Coolant 5 Liter',
            stock: 100,
            price: 250000,
            weight: 1000,
            height: 10,
            width: 10,
            length: 10,
            reward: reward,
            product: { id: 21 },
          },
        ]),
      );
    }
  }
}
