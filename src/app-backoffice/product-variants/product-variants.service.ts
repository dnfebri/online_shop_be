import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { ProductVariant } from 'src/entities/product-variant.entity';
import { CreateProductVariantDto } from './dto/create-product-variants.dto';
import { FileService } from 'src/core/file/file.service';
import { ProductService } from '../product/products.service';
import { UpdateProductVariantDto } from './dto/update-product-variants.dto';

@Injectable()
export class ProductVariantsService {
  constructor(
    @InjectRepository(ProductVariant)
    private productVariantRepository: Repository<ProductVariant>,
    private productService: ProductService,
    private fileService: FileService,
  ) {}

  findManyWithPagination(
    product_id: number,
    paginationOptions: IPaginationOptions,
  ): Promise<ProductVariant[]> {
    return this.productVariantRepository.find({
      relations: {
        product: true,
      },
      where: {
        product: {
          id: product_id,
        },
      },
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  async findOne(
    condition: EntityCondition<ProductVariant>,
  ): Promise<ProductVariant> {
    const productVariant = await this.productVariantRepository.findOne({
      relations: {
        product: true,
      },
      where: condition,
    });
    if (!productVariant) {
      throw new NotFoundException('cant find product variant');
    }
    return productVariant;
  }

  findById(
    condition: EntityCondition<ProductVariant>,
  ): Promise<NullableType<ProductVariant>> {
    return this.productVariantRepository.findOne({
      where: condition,
      relations: ['product'],
    });
  }

  async create(payload: CreateProductVariantDto): Promise<ProductVariant> {
    const product = await this.productService.findOne({
      id: payload.product_id,
    });

    let img = '';
    if (payload.img) {
      img = (await this.fileService.uploadProductImg(payload.img)).key;
    }

    const reward: { [key: string]: number } = {
      lvl1: payload.reward[0],
      lvl2: payload.reward[1],
      lvl3: payload.reward[2],
      lvl4: payload.reward[3],
      lvl5: payload.reward[4],
    };

    return this.productVariantRepository.save(
      this.productVariantRepository.create({
        ...payload,
        img,
        reward,
        product,
      }),
    );
  }

  async update(
    payload: UpdateProductVariantDto,
    id: number,
  ): Promise<ProductVariant> {
    const productVariant = await this.findOne({
      id,
    });

    Object.assign(productVariant, {
      name: payload.name,
      sku: payload.sku,
      stock: payload.stock,
      price: payload.price,
      weight: payload.weight,
      height: payload.height,
      length: payload.length,
    });

    if (
      payload.product_id &&
      payload.product_id !== productVariant.product.id
    ) {
      productVariant.product = await this.productService.findOne({
        id: payload.product_id,
      });
    }

    if (payload.img) {
      productVariant.img = (
        await this.fileService.uploadProductImg(payload.img)
      ).key;
    }

    return await productVariant.save();
  }

  async remove(id: number): Promise<void> {
    const productVariant = await this.findOne({
      id,
    });
    await productVariant.remove();
  }
}
