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

    const reward = { lvl1: 5, lvl2: 4, lvl3: 3, lvl4: 2, lvl5: 1 };

    if (!countProductVariant) {
      await this.repository.save(
        this.repository.create([
          {
            sku: 'MG-P-250ML-001',
            img: '/asset/250ml.jpg',
            name: '250 ml',
            price: 75000,
            stock: 100,
            weight: 0.5,
            height: 60,
            width: 40,
            length: 30,
            reward: reward,
            product: { id: 1 },
          },
          {
            img: '/asset/500ml.jpg',
            sku: 'MG-P-500ML-001',
            name: '500 ml',
            price: 15000,
            stock: 100,
            weight: 0.5,
            height: 60,
            width: 40,
            length: 30,
            reward: reward,
            product: { id: 1 },
          },
        ]),
      );
    }
  }
}
