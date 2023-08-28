import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from 'src/entities/product.entity';
import { Repository } from 'typeorm';

@Injectable()
export class ProductSeedService {
  constructor(
    @InjectRepository(Product)
    private repository: Repository<Product>,
  ) {}

  async run() {
    const countProduct = await this.repository.count();

    const imgs = ['/asset/img.jpg', '/asset/img2.jpg', '/asset/img3.jpg'];

    const description =
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Tortor at risus viverra adipiscing at in tellus integer. Dignissim sodales ut eu sem integer vitae justo. Semper risus in hendrerit gravida rutrum. Libero volutpat sed cras ornare arcu dui. Blandit aliquam etiam erat velit scelerisque in dictum. Justo laoreet sit amet cursus sit amet dictum sit. Varius sit amet mattis vulputate. Viverra ipsum nunc aliquet bibendum enim facilisis gravida neque convallis. Faucibus et molestie ac feugiat. Morbi enim nunc faucibus a pellentesque sit. Adipiscing elit duis tristique sollicitudin nibh sit amet commodo nulla. Id velit ut tortor pretium viverra suspendisse.';

    const reward = { lvl1: 5, lvl2: 8, lvl3: 6, lvl4: 4, lvl5: 2 };

    if (!countProduct) {
      await this.repository.save(
        this.repository.create([
          {
            imgs: imgs,
            sku: 'MG-P-001',
            name: 'Interior Cleaner',
            slug: 'interior-cleaner',
            price: 75000,
            stock: 100,
            description: description,
            is_active: true,
            weight: 500,
            height: 5,
            width: 5,
            length: 5,
            reward: reward,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
          {
            imgs: imgs,
            sku: 'MG-P-002',
            name: 'Water Spot Remover',
            slug: 'water-spot-remover',
            price: 100000,
            stock: 100,
            description: description,
            is_active: true,
            weight: 500,
            height: 5,
            width: 5,
            length: 5,
            reward: reward,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
          {
            imgs: imgs,
            sku: 'MG-P-003',
            name: 'Tire Polish',
            slug: 'tire-polish',
            price: 75000,
            stock: 100,
            description: description,
            is_active: true,
            weight: 500,
            height: 5,
            width: 5,
            length: 5,
            reward: reward,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
          {
            imgs: imgs,
            sku: 'MG-P-004',
            name: 'Automotive Shampoo',
            slug: 'automotive-shampoo',
            price: 110000,
            stock: 100,
            description: description,
            is_active: true,
            weight: 500,
            height: 5,
            width: 5,
            length: 5,
            reward: reward,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
          {
            imgs: imgs,
            sku: 'MG-P-005',
            name: 'Black Restorer',
            slug: 'black-restorer',
            price: 75000,
            stock: 100,
            description: description,
            is_active: true,
            reward: reward,
            weight: 500,
            height: 5,
            width: 5,
            length: 5,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
          {
            imgs: imgs,
            sku: 'MG-P-006',
            name: 'Shine Booster',
            slug: 'shine-booster',
            price: 150000,
            stock: 100,
            description: description,
            is_active: true,
            reward: reward,
            weight: 500,
            height: 5,
            width: 5,
            length: 5,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
          {
            imgs: imgs,
            sku: 'MG-P-007',
            name: 'Stracth Wax',
            slug: 'stracth-wax',
            price: 100000,
            stock: 100,
            description: description,
            is_active: true,
            reward: reward,
            weight: 500,
            height: 5,
            width: 5,
            length: 5,
            category: { id: 2 },
            sub_category: { id: 1 },
            sub_sub_category: { id: 1 },
          },
        ]),
      );
    }
  }
}
