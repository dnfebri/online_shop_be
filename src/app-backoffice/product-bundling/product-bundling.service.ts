import {
  Injectable,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from 'src/entities/product.entity';
import { DataSource, In, IsNull, Like, Not, Repository } from 'typeorm';
import { CreateProductBundlingDto } from './dto/create-product-bundling.dto';
import { CategoriesService } from '../categories/categories.service';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { SubCategoryService } from '../sub-category/sub-category.service';
import { SubSubCategoryService } from '../sub-sub-category/sub-sub-category.service';
import { FileService } from 'src/core/file/file.service';
import { ProductService } from '../product/products.service';
import { BrandService } from '../brand/brand.service';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { ErrorException } from 'src/shared/exceptions/error.exception';
// import { UpdateProductBundlingDto } from './dto/update-bundling.dto';
import { Category } from 'src/entities/category.entity';
import { Brand } from 'src/entities/brand.entity';
import { UpdateProductBundlingDto } from './dto/update-bundling.dto';
import {
  createLog,
  deleteLog,
  updateLog,
} from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { Admin } from 'src/entities/admin.entity';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';
import * as deepDiffLib from 'deep-diff';
import { _generateSlug } from 'src/shared/utils/generate-slug';
// import { UpdateProductBundlingDto } from './dto/update-bundling.dto';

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
    filter: { name: string; brand_id: number | undefined },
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
      where: {
        bundling: Not(IsNull()),
        name: filter.name ? Like(`%${filter.name}%`) : filter.name,
        brand: filter.brand_id ? { id: filter.brand_id } : undefined,
      },
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      order: { id: 'DESC' },
    });
    return [data, count];
  }

  async getAllProductForBundling(): Promise<{
    product: Product[];
    categories: Category[];
    brand: Brand[];
  }> {
    const product = await this.productRepository.find({
      select: { id: true, name: true, stock: true },
      where: { is_active: true, bundling: IsNull() },
    });
    const brand = await this.brandService.getAllBrand();
    const categories = await this.categoryService.findAll();
    return { product, categories, brand };
  }

  async createProductBundling(
    payload: CreateProductBundlingDto,
    admin: Admin,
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

    const dataBundling = JSON.parse(payload.bundling.toString()) as {
      [key: string]: number;
    };
    const parentProduct = Object.keys(dataBundling);
    const parentProductValue = Object.values(dataBundling);
    const findPayloadBundling = await this.productRepository.find({
      where: { id: In(parentProduct), bundling: IsNull() },
    });
    if (findPayloadBundling.length !== parentProduct.length) {
      throw new NotFoundException('Parent Product Not Found');
    }
    const isStockEnough = (data: any, stock: number, bStock: number) => {
      return data.stock - stock * bStock < 0;
    };

    // Periksa setiap nilai di parentProductValue
    for (const bStock of parentProductValue) {
      if (
        findPayloadBundling.some((data) =>
          isStockEnough(data, payload.stock, bStock),
        )
      ) {
        throw new BadRequestException('Stock Product Parent Not Enough');
      }
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const imagePaths = await Promise.all(
        payload.imgs.map(
          async (file) => (await this.fileService.uploadProductImg(file)).key,
        ),
      );

      // Reduce Parent Product Stock
      if (parentProduct.length > 0) {
        parentProduct.forEach(async (idProduct: string, i: number) => {
          const product = await queryRunner.manager.findOneOrFail(Product, {
            where: { id: +idProduct },
          });

          imagePaths.push(...product.imgs);
          product.stock -= payload.stock * parentProductValue[i];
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
      }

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

      const coinLevelArray: string[] = String(payload.coin_level).split(',');

      const coin_level: { [key: string]: number } = {};

      for (let i = 0; i <= payload.coin_level.length; i++) {
        Object.assign(coin_level, { [`lvl${i}`]: coinLevelArray[i] });
      }

      const saveBundling = await queryRunner.manager.save(
        this.productRepository.create({
          ...payload,
          slug: await _generateSlug(payload.name),
          imgs: imagePaths,
          category,
          sub_category,
          sub_sub_category,
          // reward,
          bundling: dataBundling,
          brand: { id: brand?.id },
          coin_level,
        }),
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.PRODUCT_BUNDLING, saveBundling.name),
        action_type: ACTION_TYPE.CREATE,
        admin,
      });

      await queryRunner.commitTransaction();

      return saveBundling;
    } catch (error) {
      await queryRunner.rollbackTransaction();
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

  // async update(
  //   payload: UpdateProductBundlingDto,
  //   id: number,
  // ): Promise<Product> {
  //   const brand = await this.brandService.findOne({
  //     id: +payload.brand_id,
  //   });
  //   if (!brand) {
  //     throw new ErrorException({
  //       message: 'Cant Not Brand',
  //     });
  //   }
  //   const dataBundling = JSON.parse(payload.bundling.toString()) as {
  //     [key: string]: number;
  //   };
  //   const payloadParentProductId = Object.keys(dataBundling);

  //   const productBundling = await this.productRepository.findOne({
  //     where: { id, bundling: Not(IsNull()) },
  //   });
  //   if (!productBundling) {
  //     throw new ErrorException({
  //       message: 'Cant Not Product Bundling',
  //     });
  //   }

  //   const productImg0 = [productBundling.imgs[0]];
  //   const productStockReturn = productBundling.stock;
  //   const productStockBundlingReturn = Object.entries(
  //     productBundling.bundling,
  //   ).map(([key, value]) => ({ [key]: value }));
  //   // const productStockParentIdReturn = Object.keys(productBundling.bundling);
  //   // const productStockParentValueReturn = Object.values(
  //   //   productBundling.bundling,
  //   // );
  //   // const productBundlingReturn = product.bundling ?? [];
  //   const queryRunner = this.dataSource.createQueryRunner();
  //   await queryRunner.connect();
  //   await queryRunner.startTransaction();

  //   // check Parent Product dari payload
  //   const parentProducts = await this.productRepository.find({
  //     where: { id: In(payloadParentProductId), bundling: IsNull() },
  //   });
  //   if (parentProducts.length !== payloadParentProductId.length) {
  //     throw new ErrorException({
  //       message: 'Parent Product Not Found',
  //     });
  //   }

  //   // ==== MASIH ERROR CHANGED UPDATE NO STOCK ==== //
  //   parentProducts.forEach((item) => {
  //     if (payloadParentProductId.includes(item.id.toString())) {
  //       const stockInColBundling = productStockBundlingReturn.find((ojb) =>
  //         ojb.hasOwnProperty(item.id),
  //       );
  //       if (stockInColBundling) {
  //         item.stock += productBundling.stock * stockInColBundling[item.id];
  //       }
  //     }
  //     if (item.stock - payload.stock < 0) {
  //       throw new ErrorException({
  //         message: 'Stock Product Parent Not Enough',
  //       });
  //     }
  //     productImg0.push(...item.imgs);
  //   });

  //   try {
  //     payloadParentProductId.map(async (idx) => {
  //       if (!payloadParentProductId.includes(idx)) {
  //         const productReturn = await queryRunner.manager.findOneOrFail(
  //           Product,
  //           {
  //             where: { id: +idx },
  //           },
  //         );

  //         productReturn.stock += productStockReturn;
  //         await queryRunner.manager.update(
  //           Product,
  //           { id: productReturn.id },
  //           { stock: productReturn.stock },
  //         );
  //       }
  //     });

  //     // Reduce Parent Product Stock
  //     payloadParentProductId.map(async (idx: string) => {
  //       const productReduce = await queryRunner.manager.findOneOrFail(Product, {
  //         where: { id: +idx },
  //       });

  //       // condition Return stock product Parent
  //       if (payloadParentProductId.includes(productReduce.id.toString())) {
  //         productReduce.stock += productStockReturn;
  //       }

  //       productReduce.stock -= payload.stock;
  //       await queryRunner.manager.update(
  //         Product,
  //         { id: productReduce.id },
  //         { stock: productReduce.stock },
  //       );
  //     });

  //     Object.assign(product, {
  //       name: payload.name,
  //       sku: payload.sku,
  //       description: payload.description,
  //       stock: payload.stock,
  //       weight: payload.weight,
  //       price: payload.price,
  //       height: payload.height,
  //       length: payload.length,
  //       is_active: payload.is_active,
  //       brand: brand?.id,
  //       bundling: payloadBundling,
  //       imgs: productImg0,
  //     });

  //     if (payload.category_id) {
  //       product.category = await this.categoryService.findOne({
  //         id: payload.category_id,
  //       });
  //     }
  //     if (payload.sub_category_id) {
  //       product.sub_category = await this.subCategoryService.findOne({
  //         id: payload.sub_category_id,
  //       });
  //     }
  //     if (payload.sub_sub_category_id) {
  //       product.sub_sub_category = await this.subSubCategoryService.findOne({
  //         id: payload.sub_sub_category_id,
  //       });
  //     }
  //     const newReward = payload.reward.map((data, i) => ({
  //       [`lvl${i + 1}`]: data,
  //     }));
  //     if (payload.reward) {
  //       product.reward = Object.assign(product.reward, ...newReward);
  //     }

  //     if (payload.coin_level) {
  //       const newCoinLevel = payload.coin_level.map((data, i) => {
  //         return { [`lvl${i}`]: data };
  //       });
  //       // const newCoinLevel = payload.coin_level.map((data, i) => ({
  //       //   [`lvl${i}`]: data,
  //       // }));
  //       if (!product.coin_level) {
  //         product.coin_level = Object.assign({}, ...newCoinLevel);
  //       } else
  //         product.coin_level = Object.assign(
  //           product.coin_level,
  //           ...newCoinLevel,
  //         );
  //     }

  //     await queryRunner.manager.update(Product, product.id, {
  //       ...product,
  //       __typename: undefined,
  //     });

  //     await queryRunner.commitTransaction();

  //     return product;
  //   } catch (error) {
  //     await queryRunner.rollbackTransaction();
  //     throw new InternalServerErrorException('Update Bundling Product error');
  //   } finally {
  //     await queryRunner.release();
  //   }
  // }

  async updateStock(
    id: number,
    addStock: number,
    admin: Admin,
  ): Promise<number> {
    const product = await this.findById({
      id,
      bundling: Not(IsNull()),
    });

    const dataBundling = product.bundling as {
      [key: string]: number;
    };
    const parentProduct = Object.keys(dataBundling);
    const parentProductValue = Object.values(dataBundling);
    const findPayloadBundling = await this.productRepository.find({
      where: { id: In(parentProduct), bundling: IsNull() },
    });
    if (findPayloadBundling.length !== parentProduct.length) {
      throw new NotFoundException('Parent Product Not Found');
    }
    const isStockEnough = (data: any, stock: number) => {
      return data.stock - stock < 0;
    };

    // Periksa setiap nilai di parentProductValue
    for (const bStock of parentProductValue) {
      if (
        findPayloadBundling.some((data) =>
          isStockEnough(data, addStock * bStock),
        )
      ) {
        throw new BadRequestException('Stock Product Parent Not Enough');
      }
    }

    const meta = getDeepDiff(
      { stock: +product.stock },
      { stock: +product.stock + +addStock },
    );

    if (Object.values(meta).length <= 0) {
      return product.stock;
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      // Reduce Parent Product Stock
      if (parentProduct.length > 0) {
        parentProduct.forEach(async (idProduct: string, i: number) => {
          const productParent = await queryRunner.manager.findOneOrFail(
            Product,
            {
              where: { id: +idProduct },
            },
          );

          productParent.stock -= addStock * parentProductValue[i];
          if (productParent.stock < 0) {
            await queryRunner.rollbackTransaction();
            throw new ErrorException({
              message: 'Stock Product Parent Not Enough',
            });
          }
          await queryRunner.manager.update(
            Product,
            { id: productParent.id },
            { stock: productParent.stock },
          );
        });
      }
      await queryRunner.manager.update(
        Product,
        { id: product.id },
        { stock: product.stock + addStock },
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.PRODUCT_BUNDLING + ' stock', product.name),
        action_type: ACTION_TYPE.UPDATE,
        meta,
        admin,
      });

      await queryRunner.commitTransaction();
      return product.stock + addStock;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException('Bundling Product error');
    } finally {
      await queryRunner.release();
    }
  }

  async updateWithoutStock(
    payload: UpdateProductBundlingDto,
    id: number,
    admin: Admin,
  ): Promise<Product> {
    const brand = await this.brandService.findOne({
      id: +payload.brand_id,
    });
    if (!brand) {
      throw new ErrorException({
        message: 'Cant Not Brand',
      });
    }

    const productBundling = await this.productRepository.findOne({
      where: { id, bundling: Not(IsNull()) },
      relations: { category: true, sub_category: true, sub_sub_category: true },
    });
    if (!productBundling) {
      throw new ErrorException({
        message: 'Cant Not Product Bundling',
      });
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
    const newCoinLevel = payload.coin_level.map((data, i) => {
      return { [`lvl${i}`]: data };
    });

    // const coin_level = {};
    // if (!productBundling.coin_level) {
    //   coin_level = Object.assign({}, ...newCoinLevel);
    // } else
    //   coin_level = Object.assign(productBundling.coin_level, ...newCoinLevel);

    const meta = getDeepDiff(
      {
        name: productBundling.name,
        sku: productBundling.sku,
        description: productBundling.description,
        weight: productBundling.weight,
        price: productBundling.price,
        height: productBundling.height,
        length: productBundling.length,
        category: productBundling.category.name,
        sub_category: productBundling.sub_category.name,
        sub_sub_category: productBundling.sub_sub_category.name,
      },
      {
        name: payload.name,
        sku: payload.sku,
        description: payload.description,
        weight: payload.weight,
        price: payload.price,
        height: payload.height,
        length: payload.length,
        category: category.name,
        sub_category: sub_category.name,
        sub_sub_category: sub_sub_category.name,
      },
    );

    const coinLevelDeepDiff: any[] = deepDiffLib(
      {
        coin_level: productBundling.coin_level,
      },
      {
        coin_level: Object.assign({}, ...newCoinLevel),
      },
    );

    if (coinLevelDeepDiff) {
      const metaCoinLevel = coinLevelDeepDiff.map((value) => {
        return { [value.path[1]]: `${value.lhs} -> ${value.rhs}` };
      });
      const combinedMeta = metaCoinLevel.reduce((acc, currentValue) => {
        return { ...acc, ...currentValue };
      }, {});
      Object.assign(meta, {
        coin_level: combinedMeta,
      });
    }

    // const newReward = payload.reward.map((data, i) => ({
    //   [`lvl${i + 1}`]: +data,
    // }));

    // const rewardDeepDiff: any[] = deepDiffLib(
    //   {
    //     reward: productBundling.reward,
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
      return productBundling;
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      Object.assign(productBundling, {
        name: payload.name,
        sku: payload.sku,
        description: payload.description,
        weight: payload.weight,
        price: payload.price,
        height: payload.height,
        length: payload.length,
        is_active: payload.is_active,
        brand: brand?.id,
      });

      productBundling.category = category;
      productBundling.sub_category = sub_category;
      productBundling.sub_sub_category = sub_sub_category;
      // productBundling.reward = Object.assign({}, ...newReward);
      productBundling.coin_level = Object.assign({}, ...newCoinLevel);

      await queryRunner.manager.update(Product, productBundling.id, {
        ...productBundling,
        __typename: undefined,
      });

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.PRODUCT_BUNDLING, productBundling.name),
        action_type: ACTION_TYPE.UPDATE,
        meta,
        admin,
      });

      await queryRunner.commitTransaction();

      return productBundling;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException('Update Bundling Product error');
    } finally {
      await queryRunner.release();
    }
  }

  async remove(id: number, admin: Admin): Promise<void> {
    const product = await this.productRepository.findOne({
      where: { id, bundling: Not(IsNull()) },
    });
    if (!product) {
      throw new ErrorException({
        message: 'Cant Not Product Bundling',
      });
    }
    const parentProduct = Object.entries(product.bundling).map(
      ([key, value]) => ({ [key]: value }),
    );

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    // Return stock product Parent
    await queryRunner.startTransaction();
    parentProduct.map(async (obj) => {
      const [idx, value] = Object.entries(obj)[0];
      const productReturn = await queryRunner.manager.findOneOrFail(Product, {
        where: { id: +idx },
      });

      productReturn.stock += product.stock * +value;
      await queryRunner.manager.update(
        Product,
        { id: productReturn.id },
        { stock: productReturn.stock },
      );
    });
    await queryRunner.manager.insert(AdminActivity, {
      action: deleteLog(ModuleName.PRODUCT_BUNDLING, product.name),
      action_type: ACTION_TYPE.DELETE,
      admin,
    });
    await queryRunner.commitTransaction();
    await product.remove();
  }
}
