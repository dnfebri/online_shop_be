import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from 'src/entities/product.entity';
import { FileService } from 'src/core/file/file.service';
import { CategoriesService } from '../categories/categories.service';
import { UpdateProductImgDto } from './dto/update-product-img.dto';
import { SubCategoryService } from '../sub-category/sub-category.service';
import { SubSubCategoryService } from '../sub-sub-category/sub-sub-category.service';
import { UpdateProductStatusDto } from './dto/update-product-status.dto';
import { UpdateRewardByCategoryDto } from '../brand/dto/update-reward.dto';
import { UpdateProductStockDto } from './dto/update-product-stock.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    private fileService: FileService,
    private categoryService: CategoriesService,
    private subCategoryService: SubCategoryService,
    private subSubCategoryService: SubSubCategoryService,
  ) {}

  async getAllActiveProduct(): Promise<Product[]> {
    return await this.productRepository.find({ where: { is_active: true } });
  }

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<[Product[], number]> {
    const [data, count] = await this.productRepository.findAndCount({
      where: { bundling: IsNull() },
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      order: { id: 'DESC' },
    });
    return [data, count];
  }

  async searchProduct(context: string): Promise<Product[]> {
    try {
      const product = await this.productRepository
        .createQueryBuilder('product')
        .where('product.name like :name', { name: `%${context}%` })
        .getMany();
      if (!product) throw new NotFoundException();
      return product;
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findOne(condition: EntityCondition<Product>): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: condition,
      relations: {
        variants: true,
        category: true,
        sub_category: true,
        sub_sub_category: true,
      },
    });
    if (!product) {
      throw new NotFoundException('cant find product');
    }
    return product;
  }

  async create(payload: CreateProductDto): Promise<Product> {
    if (!payload.imgs?.length) {
      throw new BadRequestException('Need minimum 1 image for product');
    }

    const category = await this.categoryService.findOne({
      id: payload.category_id,
    });
    const sub_category = await this.subCategoryService.findOne({
      id: payload.sub_category_id,
    });
    const sub_sub_category = await this.subSubCategoryService.findOne({
      id: payload.sub_sub_category_id,
    });
    const imagePaths = await Promise.all(
      payload.imgs.map(
        async (file) => (await this.fileService.uploadProductImg(file)).key,
      ),
    );

    const rewardArray: string[] = String(payload.reward).split(',');

    const rewardFloatArray: number[] = rewardArray.map((value: string) =>
      parseFloat(value),
    );

    const reward: { [key: string]: number } = {};

    for (let i = 0; i <= 20; i++) {
      Object.assign(reward, {
        [`lvl${i + 1}`]: rewardFloatArray[i],
      });
    }

    return await this.productRepository.save(
      this.productRepository.create({
        ...payload,
        imgs: imagePaths,
        meta_title: payload.meta_title ? payload.meta_title : undefined,
        sub_description: payload.sub_description
          ? payload.sub_description
          : undefined,
        heading_sub_description: payload.heading_sub_description
          ? payload.heading_sub_description
          : undefined,
        category,
        sub_category,
        sub_sub_category,
        reward,
      }),
    );
  }

  async updateStatus(
    data: UpdateProductStatusDto,
    id: number,
  ): Promise<Product> {
    const product = await this.findOne({ id });
    Object.assign(product, { is_active: data.is_active });
    return await this.productRepository.save(product);
  }

  async updateStock(data: UpdateProductStockDto, id: number): Promise<Product> {
    const product = await this.findOne({ id });
    Object.assign(product, { stock: product.stock + data.stock });
    return await this.productRepository.save(product);
  }

  async updateRewardByBrand(
    brand_id: number,
    payload: UpdateRewardByCategoryDto,
  ) {
    // const rewardArray: string[] = String(payload).split(',');

    // const rewardFloatArray: number[] = rewardArray.map((value: string) =>
    //   parseFloat(value),
    // );
    const reward: { [key: string]: number } = {};

    payload.reward.map((data, i) => {
      Object.assign(reward, { [`lvl${i + 1}`]: data });
    });

    const query = `update product set reward = '${JSON.stringify(
      reward,
    )}' where brand_id = ${brand_id}`;
    return await this.productRepository.query(query);
  }

  async update(payload: UpdateProductDto, id: number): Promise<Product> {
    const product = await this.findOne({
      id,
    });

    Object.assign(product, {
      name: payload.name,
      sku: payload.sku,
      description: payload.description,
      weight: payload.weight,
      price: payload.price,
      height: payload.height,
      length: payload.length,
      is_active: payload.is_active,
    });
    if (payload.slug) {
      product.slug = payload.slug;
    }
    if (payload.meta_title) {
      product.meta_title = payload.meta_title;
    }
    if (payload.heading_sub_description) {
      product.heading_sub_description = payload.heading_sub_description;
    }
    if (payload.sub_description) {
      product.sub_description = payload.sub_description;
    }

    if (payload.category_id) {
      product.category = await this.categoryService.findOne({
        id: payload.category_id,
      });
    }
    if (payload.sub_category_id) {
      product.sub_category = await this.subCategoryService.findOne({
        id: payload.sub_category_id,
      });
    }
    if (payload.sub_sub_category_id) {
      product.sub_sub_category = await this.subSubCategoryService.findOne({
        id: payload.sub_sub_category_id,
      });
    }
    const newReward = payload.reward.map((data, i) => ({
      [`lvl${i + 1}`]: data,
    }));

    if (payload.reward) {
      product.reward = Object.assign(product.reward, ...newReward);
      // product.reward = {
      //   lvl1: payload.reward[0],
      //   lvl2: payload.reward[1],
      //   lvl3: payload.reward[2],
      //   lvl4: payload.reward[3],
      //   lvl5: payload.reward[4],
      // };
    }

    return await product.save();
  }

  async updateImage(
    id: number,
    payload: UpdateProductImgDto,
  ): Promise<Product> {
    const product = await this.findOne({ id });

    if (!product) throw new BadRequestException('invalid product');

    const imgs = product.imgs;

    if (payload.action == 'create') {
      if (!payload.img) throw new BadRequestException('img is required');
      const upload = await this.fileService.uploadProductImg(payload.img);
      imgs.push(upload.key);
    }

    if (payload.action == 'update') {
      if (!payload.img) throw new BadRequestException('img is required');
      if (!payload.index) throw new BadRequestException('index is required');

      const upload = await this.fileService.uploadProductImg(payload.img);
      if (payload.index >= 0 && payload.index < imgs.length) {
        imgs[payload.index] = upload.key;
      }
    }

    if (payload.action == 'delete') {
      if (!payload.index) throw new BadRequestException('index is required');
      imgs.splice(payload.index, 1);
    }

    product.imgs = imgs;
    return await this.productRepository.save(product);
  }

  async remove(id: number): Promise<void> {
    const product = await this.findOne({
      id,
    });
    await product.remove();
  }
}
