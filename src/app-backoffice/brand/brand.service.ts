import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brand } from 'src/entities/brand.entity';
import { Repository } from 'typeorm';
import { ProductService } from '../product/products.service';
import { CreateBrandDto } from './dto/create-brand.dto';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { UpdateBrandDto } from './dto/update-brand.dto';

@Injectable()
export class BrandService {
  constructor(
    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,
    private readonly productService: ProductService,
  ) {}

  async create(payload: CreateBrandDto): Promise<Brand> {
    return await this.brandRepository.save(
      this.brandRepository.create(payload),
    );
  }

  async findOne(
    condition: EntityCondition<Brand>,
  ): Promise<NullableType<Brand>> {
    const brand = await this.brandRepository.findOne({ where: condition });
    if (!brand) {
      throw new NotFoundException('Cant find Brand');
    }
    return brand;
  }

  async update(id: number, payload: UpdateBrandDto): Promise<Brand> {
    const brand = await this.findOne({ id: id });
    if (!brand) throw new NotFoundException();
    Object.assign(brand, payload);
    return brand.save();
  }

  async getAllBrand(): Promise<Brand[]> {
    return await this.brandRepository.find({
      select: { id: true, name: true },
    });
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
