import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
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
        async (file) => (await this.fileService.uploadMulti(file)).path,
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
          async (file) => (await this.fileService.uploadMulti(file)).path,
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

  async remove(id: number): Promise<void> {
    try {
      await this.productRepository.delete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
