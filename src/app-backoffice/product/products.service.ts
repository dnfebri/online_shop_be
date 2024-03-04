import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, Repository } from 'typeorm';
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
import { Admin } from 'src/entities/admin.entity';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import {
  createLog,
  deleteLog,
  updateLog,
} from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { Brand } from 'src/entities/brand.entity';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';
// import * as deepDiffLib from 'deep-diff';
import { _generateSlug } from 'src/shared/utils/generate-slug';
import { BrandService } from '../brand/brand.service';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Product)
    private productRepository: Repository<Product>,
    private fileService: FileService,
    private categoryService: CategoriesService,
    private subCategoryService: SubCategoryService,
    private subSubCategoryService: SubSubCategoryService,
    private brandService: BrandService,
    private readonly datasource: DataSource,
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

  async create(payload: CreateProductDto, admin: Admin): Promise<Product> {
    if (!payload.imgs?.length) {
      throw new BadRequestException('Need minimum 1 image for product');
    }

    const category = await this.categoryService.findOne({
      id: payload.category_id,
    });
    if (!category) throw new BadRequestException();

    const sub_category = await this.subCategoryService.findOne({
      id: payload.sub_category_id,
    });
    if (!sub_category) throw new BadRequestException();

    const sub_sub_category = await this.subSubCategoryService.findOne({
      id: payload.sub_sub_category_id,
    });
    if (!sub_sub_category) throw new BadRequestException();

    const brand = await this.brandService.findOne({ id: payload.brand_id });
    if (!brand) throw new BadRequestException();

    const imagePaths = await Promise.all(
      payload.imgs.map(
        async (file) => (await this.fileService.uploadProductImg(file)).key,
      ),
    );

    // const rewardArray: string[] = String(payload.reward).split(',');

    // const rewardFloatArray: number[] = rewardArray.map((value: string) =>
    //   parseFloat(value),
    // );

    // const reward: { [key: string]: number } = {};

    // for (let i = 0; i <= 20; i++) {
    //   Object.assign(reward, {
    //     [`lvl${i + 1}`]: rewardFloatArray[i],
    //   });
    // }

    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(Product, {
          imgs: imagePaths,
          meta_title: payload.meta_title ? payload.meta_title : undefined,
          sub_description: payload.sub_description
            ? payload.sub_description
            : undefined,
          heading_sub_description: payload.heading_sub_description
            ? payload.heading_sub_description
            : undefined,
          name: payload.name,
          sku: payload.sku,
          slug: await _generateSlug(payload.name),
          stock: +payload.stock,
          price: +payload.price,
          description: payload.description,
          is_active: payload.is_active,
          weight: +payload.weight,
          height: +payload.height,
          length: +payload.length,
          width: +payload.width,
          brand,
          // reward,
          category,
          sub_category,
          sub_sub_category,
        }),
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.PRODUCT, res.name),
        action_type: ACTION_TYPE.CREATE,
        admin,
      });
      await queryRunner.commitTransaction();
      return res;
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }

    // return await this.productRepository.save(
    //   this.productRepository.create({
    //     ...payload,
    //     imgs: imagePaths,
    //     meta_title: payload.meta_title ? payload.meta_title : undefined,
    //     sub_description: payload.sub_description
    //       ? payload.sub_description
    //       : undefined,
    //     heading_sub_description: payload.heading_sub_description
    //       ? payload.heading_sub_description
    //       : undefined,
    //     category,
    //     sub_category,
    //     sub_sub_category,
    //     reward,
    //   }),
    // );
  }

  async updateStatus(
    data: UpdateProductStatusDto,
    id: number,
    admin: Admin,
  ): Promise<Product> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const product = await queryRunner.manager.findOneOrFail(Product, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });
    try {
      await queryRunner.manager.update(
        Product,
        { id: product.id },
        { is_active: data.is_active },
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: `${data.is_active ? 'activated' : 'disactivated'} -> ${
          ModuleName.PRODUCT
        } ${product.bundling ? 'bundling' : ''} -> ${product.name}`,
        action_type: ACTION_TYPE.UPDATE,
        admin,
      });
      await queryRunner.commitTransaction();
      return product;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async updateStock(
    data: UpdateProductStockDto,
    id: number,
    admin: Admin,
  ): Promise<Product> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const product = await queryRunner.manager.findOneOrFail(Product, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });

    const meta = getDeepDiff(
      { stock: +product.stock },
      { stock: +product.stock + +data.stock },
    );

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return product;
    }
    try {
      await queryRunner.manager.update(
        Product,
        {
          id: product.id,
        },
        {
          stock: +product.stock + +data.stock,
        },
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: `update stock -> ${ModuleName.PRODUCT} -> ${product.name}`,
        action_type: ACTION_TYPE.UPDATE,
        meta,
        admin,
      });
      await queryRunner.commitTransaction();
      return product;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
    // const product = await this.findOne({ id });
    // Object.assign(product, { stock: product.stock + data.stock });
    // return await this.productRepository.save(product);
  }

  async updateRewardByBrand(
    brand_id: number,
    payload: UpdateRewardByCategoryDto,
    admin: Admin,
  ) {
    const reward: { [key: string]: number } = {};

    payload.reward.map((data, i) => {
      Object.assign(reward, { [`lvl${i + 1}`]: data });
    });
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const brand = await queryRunner.manager.findOneOrFail(Brand, {
      where: { id: brand_id },
      lock: { mode: 'pessimistic_write' },
    });

    try {
      const query = `update product set reward = '${JSON.stringify(
        reward,
      )}' where brand_id = ${brand_id}`;
      await queryRunner.manager.query(query);
      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.PRODUCT + ' reward by brand', brand.name),
        action_type: ACTION_TYPE.UPDATE,
        admin,
      });
      await queryRunner.commitTransaction();
      return brand;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async update(
    payload: UpdateProductDto,
    id: number,
    admin: Admin,
  ): Promise<Product> {
    const category = await this.categoryService.findOne({
      id: payload.category_id,
    });

    if (!category) throw new BadRequestException();

    const sub_category = await this.subCategoryService.findOne({
      id: payload.sub_category_id,
    });

    if (!sub_category) throw new BadRequestException();

    const sub_sub_category = await this.subSubCategoryService.findOne({
      id: payload.sub_sub_category_id,
    });

    if (!sub_sub_category) throw new BadRequestException();

    const brand = await this.brandService.findOne({ id: +payload.brand_id });
    if (!brand) throw new BadRequestException();

    // const newReward = payload.reward.map((data, i) => ({
    //   [`lvl${i + 1}`]: +data,
    // }));

    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const product = await queryRunner.manager.findOneOrFail(Product, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
      relations: { category: true, sub_category: true, sub_sub_category: true },
    });

    const meta = getDeepDiff(
      {
        name: product.name,
        sku: product.sku,
        description: product.description,
        weight: product.weight,
        price: product.price,
        height: product.height,
        length: product.length,
        is_active: product.is_active,
        slug: product.slug,
        meta_title: product.meta_title,
        heading_sub_description: product.heading_sub_description,
        sub_description: product.sub_description,
        category: product.category.name,
        sub_category: product.sub_category.name,
        sub_sub_category: product.sub_sub_category.name,
        brand: product.brand.name,
      },
      {
        name: payload.name,
        sku: payload.sku,
        description: payload.description,
        weight: payload.weight,
        price: payload.price,
        height: payload.height,
        length: payload.length,
        is_active: payload.is_active,
        slug: payload.slug ? payload.slug : product.slug,
        meta_title: payload.meta_title,
        heading_sub_description: payload.heading_sub_description,
        sub_description: payload.sub_description,
        category: category.name,
        sub_category: sub_category.name,
        sub_sub_category: sub_sub_category.name,
        brand: brand.name,
      },
    );

    // const rewardDeepDiff: any[] = deepDiffLib(
    //   {
    //     reward: product.reward,
    //   },
    //   {
    //     reward: Object.assign({}, ...newReward),
    //   },
    // );
    // if (rewardDeepDiff) {
    //   const metaReward = rewardDeepDiff.map((value) => {
    //     return { [value.path[1]]: `${value.lhs} -> ${value.rhs}` };
    //   });
    //   const combinedMeta = metaReward.reduce((acc, currentValue) => {
    //     return { ...acc, ...currentValue };
    //   }, {});
    //   Object.assign(meta, {
    //     reward: combinedMeta,
    //   });
    // }

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return product;
    }
    try {
      // const reward = Object.assign(product.reward, ...newReward);
      await queryRunner.manager.update(
        Product,
        { id: product.id },
        {
          name: payload.name,
          sku: payload.sku,
          description: payload.description,
          weight: payload.weight,
          price: payload.price,
          height: payload.height,
          length: payload.length,
          is_active: payload.is_active,
          slug: payload.slug,
          meta_title: payload.meta_title,
          heading_sub_description: payload.heading_sub_description,
          sub_description: payload.sub_description,
          category,
          sub_category,
          sub_sub_category,
          brand,
        },
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.PRODUCT, product.name),
        action_type: ACTION_TYPE.UPDATE,
        meta,
        admin,
      });
      await queryRunner.commitTransaction();
      return product;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
  }

  async updateImage(
    id: number,
    payload: UpdateProductImgDto,
    admin: Admin,
  ): Promise<Product> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    const product = await queryRunner.manager.findOneOrFail(Product, {
      where: { id: id },
      lock: { mode: 'pessimistic_write' },
    });

    const imgs = product.imgs;

    if (payload.action == 'create') {
      if (!payload.img) {
        await queryRunner.rollbackTransaction();
        throw new BadRequestException('img is required');
      }
      const upload = await this.fileService.uploadProductImg(payload.img);
      imgs.push(upload.key);
    }

    if (payload.action == 'update') {
      if (!payload.img) {
        await queryRunner.rollbackTransaction();
        throw new BadRequestException('img is required');
      }
      if (!payload.index) {
        await queryRunner.rollbackTransaction();
        throw new BadRequestException('index is required');
      }

      const upload = await this.fileService.uploadProductImg(payload.img);
      if (payload.index >= 0 && payload.index < imgs.length) {
        imgs[payload.index] = upload.key;
      }
    }

    if (payload.action == 'delete') {
      if (!payload.index) {
        await queryRunner.rollbackTransaction();
        throw new BadRequestException('index is required');
      }
      imgs.splice(payload.index, 1);
    }

    product.imgs = imgs;

    try {
      const res = await queryRunner.manager.save(product);

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(
          ModuleName.PRODUCT + ` img (${payload.action})`,
          product.name,
        ),
        action_type: ACTION_TYPE.UPDATE,
        admin,
      });
      await queryRunner.commitTransaction();
      return res;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }

    // const product = await this.findOne({ id });

    // if (!product) throw new BadRequestException('invalid product');

    // const imgs = product.imgs;

    // if (payload.action == 'create') {
    //   if (!payload.img) throw new BadRequestException('img is required');
    //   const upload = await this.fileService.uploadProductImg(payload.img);
    //   imgs.push(upload.key);
    // }

    // if (payload.action == 'update') {
    //   if (!payload.img) throw new BadRequestException('img is required');
    //   if (!payload.index) throw new BadRequestException('index is required');

    //   const upload = await this.fileService.uploadProductImg(payload.img);
    //   if (payload.index >= 0 && payload.index < imgs.length) {
    //     imgs[payload.index] = upload.key;
    //   }
    // }

    // if (payload.action == 'delete') {
    //   if (!payload.index) throw new BadRequestException('index is required');
    //   imgs.splice(payload.index, 1);
    // }

    // product.imgs = imgs;
    // return await this.productRepository.save(product);
  }

  async remove(id: number, admin: Admin): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    const product = await queryRunner.manager.findOneOrFail(Product, {
      where: { id: id },
    });
    try {
      await queryRunner.manager.delete(Product, { id: product.id });

      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(ModuleName.PRODUCT, product.name),
        action_type: ACTION_TYPE.DELETE,
        admin,
      });
      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }
    // const product = await this.findOne({
    //   id,
    // });
    // await product.remove();
  }
}
