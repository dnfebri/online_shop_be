import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FlashSale } from 'src/entities/flash-sale.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { DataSource, Repository } from 'typeorm';
import { CreateFlashSaleDTO } from './create-flash-sale.dto';
import { ProductService } from '../product/products.service';
import { UpdateFlashSaleDTO } from './update-flash-sale.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { ErrorException } from 'src/shared/exceptions/error.exception';
import {
  createLog,
  deleteLog,
  updateLog,
} from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { Admin } from 'src/entities/admin.entity';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';

@Injectable()
export class FlashSaleService {
  constructor(
    @InjectRepository(FlashSale)
    private flashSaleRepository: Repository<FlashSale>,
    private productService: ProductService,
    private readonly datasource: DataSource,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<[FlashSale[], number]> {
    const [data, count] = await this.flashSaleRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      relations: { product: true },
      select: {
        product: {
          id: true,
          name: true,
          sku: true,
          price: true,
          slug: true,
          imgs: true,
        },
      },
    });
    return [data, count];
  }

  async findOne(condition: EntityCondition<FlashSale>): Promise<FlashSale> {
    const flashSale = await this.flashSaleRepository.findOne({
      where: condition,
      relations: { product: true },
      select: { product: { id: true, name: true, sku: true, price: true } },
    });
    if (!flashSale) {
      throw new NotFoundException('Cant find FlashSale');
    }
    return flashSale;
  }

  async fillterFlashSaleByName(
    context: string,
  ): Promise<NullableType<FlashSale[]>> {
    try {
      const flashSales = await this.flashSaleRepository
        .createQueryBuilder('flash_sale')
        .leftJoinAndSelect('flash_sale.product', 'product')
        .select([
          'flash_sale.id',
          'flash_sale.start',
          'flash_sale.end',
          'flash_sale.price',
          // 'flash_sale.discount',
          'flash_sale.margin_stock',
          'flash_sale.discount_price',
          'product.id',
          'product.name',
          'product.imgs',
          'product.slug',
          'product.sku',
          'product.price',
        ])
        .where('product.name like :name', { name: `%${context}%` })
        .getMany();

      return flashSales;
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async create(data: CreateFlashSaleDTO, admin: Admin): Promise<FlashSale> {
    const product = await this.productService.findOne({
      id: data.product_id,
    });
    if (!product) throw new BadRequestException();
    if (product.stock < data.margin_stock) {
      throw new ErrorException({
        stock: 'Insufficient product stock',
      });
    }
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      const res = await queryRunner.manager.save(
        queryRunner.manager.create(FlashSale, {
          start: data.start,
          end: data.end,
          price: data.price,
          discount_price: data.discount_price,
          discount_flat: data.discount_flat,
          discount_percent: data.discount_percent,
          margin_stock: data.margin_stock,
          product,
        }),
      );
      await queryRunner.manager.insert(AdminActivity, {
        action: createLog(ModuleName.FLASH_SALE, res.product.name),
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
  }

  async update(
    id: number,
    payload: UpdateFlashSaleDTO,
    admin: Admin,
  ): Promise<FlashSale> {
    const product = await this.productService.findOne({
      id: payload.product_id,
    });

    if (!product) {
      throw new BadRequestException();
    }

    if (product.stock < payload.margin_stock) {
      throw new ErrorException({
        stock: 'Insufficient product stock',
      });
    }

    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const flashSale = await queryRunner.manager.findOneOrFail(FlashSale, {
      where: { id: id },
      relations: { product: true },
      lock: { mode: 'pessimistic_write' },
    });
    console.log(
      flashSale.start.toISOString(),
      new Date(payload.start).toISOString(),
    );

    const meta = getDeepDiff(
      {
        start: flashSale.start.toISOString(),
        end: flashSale.end.toISOString(),
        price: flashSale.price,
        discount_flat: flashSale.discount_flat,
        discount_percent: flashSale.discount_percent,
        margin_stock: flashSale.margin_stock,
        product_id: flashSale.product.id,
      },
      {
        start: new Date(payload.start).toISOString(),
        end: new Date(payload.end).toISOString(),
        price: payload.price,
        discount_flat: payload.discount_flat,
        discount_percent: payload.discount_percent,
        margin_stock: payload.margin_stock,
        product_id: payload.product_id,
      },
    );

    if (Object.values(meta).length <= 0) {
      await queryRunner.rollbackTransaction();
      return flashSale;
    }
    try {
      await queryRunner.manager.update(
        FlashSale,
        { id: flashSale.id },
        {
          start: payload.start,
          end: payload.end,
          price: payload.price,
          discount_flat: payload.discount_flat,
          discount_percent: payload.discount_percent,
          margin_stock: payload.margin_stock,
          product,
        },
      );

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.FLASH_SALE, flashSale.product.name),
        action_type: ACTION_TYPE.UPDATE,
        meta,
        admin,
      });
      await queryRunner.commitTransaction();
      return flashSale;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException();
    } finally {
      await queryRunner.release();
    }

    // if (product.stock < payload.margin_stock) {
    //   throw new ErrorException({
    //     stock: 'Insufficient product stock',
    //   });
    // }

    // // empty the flashsale discount and then assign an updated one
    // flashSale.discount_flat = 0;
    // flashSale.discount_percent = 0;

    // Object.assign(flashSale, payload);

    // return await flashSale.save();
  }

  async delete(id: number, admin: Admin): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    const flashSale = await queryRunner.manager.findOneOrFail(FlashSale, {
      where: { id: id },
      relations: { product: true },
    });
    try {
      await queryRunner.manager.delete(FlashSale, { id: flashSale.id });
      await queryRunner.manager.insert(AdminActivity, {
        action: deleteLog(ModuleName.FLASH_SALE, flashSale.product.name),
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
  }
}
