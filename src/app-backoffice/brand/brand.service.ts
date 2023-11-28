import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brand } from 'src/entities/brand.entity';
import { Repository } from 'typeorm';
import { ProductService } from '../product/products.service';

@Injectable()
export class BrandService {
  constructor(
    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,
    private readonly productService: ProductService,
  ) {}

  async getAllBrand(): Promise<Brand[]> {
    return await this.brandRepository.find();
  }

  async getRewardByBrand(brand_id: number) {
    const { reward } = await this.productService.findOne({
      brand: { id: brand_id },
    });

    return reward;
  }

  async updateReward(brand_id: number, payload: any) {
    return await this.productService.updateRewardByBrand(brand_id, payload);
  }
}
