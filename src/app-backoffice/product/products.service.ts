import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from 'src/entities/product.entity';
import { FileService } from 'src/core/file/file.service';
import { CategoriesService } from '../categories/categories.service';
import { UpdateProductImgDto } from './dto/update-product-img.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    private fileService: FileService,
    private categoryService: CategoriesService,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<Product[]> {
    return await this.productRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  async findOne(condition: EntityCondition<Product>): Promise<Product> {
    const product = await this.productRepository.findOne({
      where: condition,
      relations: {
        variants: true,
        category: true,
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
    const imagePaths = await Promise.all(
      payload.imgs.map(
        async (file) => (await this.fileService.uploadProductImg(file)).path,
      ),
    );

    const reward: { [key: string]: number } = {
      lvl1: payload.reward[0],
      lvl2: payload.reward[1],
      lvl3: payload.reward[2],
      lvl4: payload.reward[3],
      lvl5: payload.reward[4],
    };

    return await this.productRepository.save(
      this.productRepository.create({
        ...payload,
        imgs: imagePaths,
        category,
        reward,
      }),
    );
  }

  async update(payload: UpdateProductDto, id: number): Promise<Product> {
    const product = await this.findOne({
      id,
    });

    Object.assign(product, {
      name: payload.name,
      sku: payload.sku,
      description: payload.description,
      stock: payload.stock,
      weight: payload.weight,
      height: payload.height,
      length: payload.length,
      is_active: payload.is_active,
    });

    if (payload.category_id) {
      product.category = await this.categoryService.findOne({
        id: payload.category_id,
      });
    }

    if (payload.imgs) {
      const imagePaths = await Promise.all(
        payload.imgs.map(
          async (file) => (await this.fileService.uploadProductImg(file)).path,
        ),
      );
      product.imgs = [...(product.imgs as Array<string>), ...imagePaths];
    }

    if (payload.reward) {
      product.reward = {
        lvl1: payload.reward[0],
        lvl2: payload.reward[1],
        lvl3: payload.reward[2],
        lvl4: payload.reward[3],
        lvl5: payload.reward[4],
      };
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
      imgs.push(upload.path);
    }

    if (payload.action == 'update') {
      if (!payload.img) throw new BadRequestException('img is required');
      if (!payload.index) throw new BadRequestException('index is required');

      const upload = await this.fileService.uploadProductImg(payload.img);
      if (payload.index >= 0 && payload.index < imgs.length) {
        imgs[payload.index] = upload.path;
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
