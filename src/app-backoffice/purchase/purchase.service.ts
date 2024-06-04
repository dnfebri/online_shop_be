import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import { ProductService } from '../product/products.service';

@Injectable()
export class PurchaseService {
  constructor(
    private datasource: DataSource,
    private readonly productService: ProductService,
  ) {}

  async createOrder(): Promise<object> {
    const payloadVarian_id = 1;
    // const onlineStore = 'Tokopedia';
    // const amount = 110000;
    // const total_amount = amount + 10000 + 1000;
    const findProducts = await this.productService.findMany({ id: In([2, 3]) });
    const test = findProducts.map((product) => {
      let varian_id: number | undefined = undefined;
      product.variants?.map((variant) => {
        if (variant.id === payloadVarian_id) {
          varian_id = variant.id;
        }
      });
      return {
        id: product.id,
        quantity: 1,
        varian_id: varian_id,
      };
    });
    // const carts = await this.productService.findMany({ id: In([2, 3]) });
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      //create order
      // const order = await queryRunner.manager.save(
      //   queryRunner.manager.create(Order, {
      //     invoice: ulid(),
      //     payment_fee: 0,
      //     shipping_fee: 0,
      //     amount,
      //     total_amount,
      //     status: OrderStatus.CONVENIENCE_STORE,
      //   }),
      // );

      // await queryRunner.manager.insert(OrderLog, {
      //   status: order.status,
      //   description: `Purchase from ${onlineStore}`,
      //   order,
      // });

      await queryRunner.commitTransaction();
      return test;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException(
        error,
        'checkout transaction error',
      );
    } finally {
      await queryRunner.release();
    }
  }
}
