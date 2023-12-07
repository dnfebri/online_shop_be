import {
  Injectable,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from 'src/entities/product.entity';
import { DataSource, IsNull, Not, Repository } from 'typeorm';
import { CreateProductBundlingDto } from './dto/create-product-bundling.dto';
import { CategoriesService } from '../categories/categories.service';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { SubCategoryService } from '../sub-category/sub-category.service';
import { SubSubCategoryService } from '../sub-sub-category/sub-sub-category.service';
import { FileService } from 'src/core/file/file.service';
import { ProductService } from '../product/products.service';
import { BrandService } from '../brand/brand.service';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { UpdateProductBundlingDto } from './dto/update-bundling.dto';
import { ErrorException } from 'src/shared/exceptions/error.exception';

@Injectable()
export class ProductBundlingService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    private fileService: FileService,
    private productService: ProductService,
    private categoryService: CategoriesService,
    private subCategoryService: SubCategoryService,
    private subSubCategoryService: SubSubCategoryService,
    private brandService: BrandService,
    private dataSource: DataSource,
  ) {}

  async updateStockProduct(
    stock: number,
    id: number,
    action: 'add' | 'reduce',
  ) {
    const product = await this.productService.findOne({
      id,
    });

    if (action === 'add') {
      Object.assign(product, {
        stock: product.stock + stock,
      });
    } else {
      Object.assign(product, {
        stock: product.stock - stock,
      });
    }

    return await product.save();
  }

  async getAllBundling(
    paginationOptions: IPaginationOptions,
  ): Promise<[Product[], number]> {
    const [data, count] = await this.productRepository.findAndCount({
      select: {
        id: true,
        name: true,
        sku: true,
        slug: true,
        imgs: true,
        is_active: true,
        price: true,
        stock: true,
      },
      where: { bundling: Not(IsNull()) },
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      order: { id: 'DESC' },
    });
    return [data, count];
  }

  async getAllProductForBundling(): Promise<any> {
    const product = await this.productRepository.find({
      select: { id: true, name: true },
      where: { is_active: true, bundling: IsNull() },
    });
    const brand = await this.brandService.getAllBrand();
    const categories = await this.categoryService.findAll();
    return { product, categories, brand };
  }

  async createProductBundling(
    payload: CreateProductBundlingDto,
  ): Promise<Product> {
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

    const brand = await this.brandService.findOne({
      id: payload.brand_id,
    });

    const bundling = payload.bundling.toString().split(',');
    const promisesProductId = bundling.map(async (idx) => {
      try {
        const product = await this.productService.findOne({ id: +idx });
        if (product.stock - payload.stock < 0) {
          return product.stock - payload.stock;
        }
        return product;
      } catch (error) {
        return false;
      }
    });
    const resultProduct = await Promise.all(promisesProductId);
    if (resultProduct.includes(false)) {
      throw new BadRequestException('Parent Product Not Found');
    }
    if (resultProduct.some((data) => typeof data === 'number' && data < 0)) {
      throw new BadRequestException('Stock Product Parent Not Enough');
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // Reduce Parent Product Stock
      resultProduct.map(async (p: Product) => {
        const product = await queryRunner.manager.findOneOrFail(Product, {
          where: { id: p.id },
        });

        product.stock -= payload.stock;
        if (product.stock < 0) {
          await queryRunner.rollbackTransaction();
          throw new ErrorException({
            message: 'Stock Product Parent Not Enough',
          });
        }
        await queryRunner.manager.update(
          Product,
          { id: product.id },
          { stock: product.stock },
        );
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

      const saveBundling = await queryRunner.manager.save(
        this.productRepository.create({
          ...payload,
          imgs: imagePaths,
          category,
          sub_category,
          sub_sub_category,
          reward,
          bundling: bundling,
          brand: { id: brand?.id },
        }),
      );

      await queryRunner.commitTransaction();

      return saveBundling;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('Product-Bundling:', error);
      throw new InternalServerErrorException('Bundling Product error');
    } finally {
      await queryRunner.release();
    }
  }

  async findById(condition: EntityCondition<Product>): Promise<Product> {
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
}
