import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { DataSource, In } from 'typeorm';
import { ProductService } from '../product/products.service';
import { Product } from 'src/entities/product.entity';
import { Order } from 'src/entities/order.entity';
import { ulid } from 'ulid';
import { OrderStatus, PaymentGroup, PaymentStatus } from 'src/enums';
import { OrderLog } from 'src/entities/order-log.entity';
import { TTemporaryCart } from './purcase.type';
import { ProductVariant } from 'src/entities/product-variant.entity';
import { ErrorException } from 'src/shared/exceptions/error.exception';
import { OrderItem } from 'src/entities/order-item.entity';
import { OrderPayment } from 'src/entities/order-payment.entity';
import { PaymentsService } from '../payments/payments.service';
import { OrderShipping } from 'src/entities/order-shipping.entity';

@Injectable()
export class PurchaseService {
  constructor(
    private datasource: DataSource,
    private readonly productService: ProductService,
    private readonly paymentService: PaymentsService,
  ) {}

  getFillProduct(product: Product, qty: number): TTemporaryCart {
    const payloadVarian_id = 1;
    product.variants.length > 0 &&
      product.variants?.map((variant) => {
        if (variant.id === payloadVarian_id) {
          return {
            product_id: product.id,
            qty: qty,
            img: product.imgs[0],
            name: product.name,
            price: product.price,
            note: 'product.note',
            amount: product.price * qty,
            weight: product.weight,
            height: product.height,
            width: product.width,
            length: product.length,
            product: { id: product.id },
            variant_id: variant.id,
          };
        }
      });
    return {
      product_id: product.id,
      qty: qty,
      img: product.imgs[0],
      name: product.name,
      price: product.price,
      note: 'product.note',
      amount: product.price * qty,
      weight: product.weight,
      height: product.height,
      width: product.width,
      length: product.length,
      product: product.id,
    };
  }

  async createOrder(): Promise<object> {
    const payload = {
      name: 'tung',
      phone: '08983981500',
      cstore: 'Tokopedia',
      amount: 110000,
      use_insurance: false,
      buy_products: [
        { productId: 4, qty: 1 },
        { productId: 2, qty: 2 },
      ],
    };
    const products = payload.buy_products.map((item) => item.productId);
    const qtys = payload.buy_products.map((item) => item.qty);
    if (products.length !== qtys.length)
      throw new BadRequestException({
        mesagge: 'products and qtys must be same length',
        exaple: [
          { productId: 4, qty: 1 },
          { productId: 2, qty: 2 },
        ],
      });

    const order_items: OrderItem[] = [];
    const total_amount = payload.amount + 10000 + 1000;
    const findProducts = await this.productService.findMany({
      id: In(products),
    });
    const temporaryCart = findProducts.map((product) => {
      const qty = payload.buy_products.find(
        (q) => q.productId === product.id,
      )?.qty;
      return this.getFillProduct(product, qty ?? 0);
    });
    const payment = await this.paymentService.findOne({
      id: 14,
      group: PaymentGroup.CONVENIENCE_STORE,
    });
    if (!payment) {
      throw new BadRequestException('invalid Payment');
    }

    // const carts = await this.productService.findMany({ id: In([2, 3]) });
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    try {
      //create order
      const order = await queryRunner.manager.save(
        queryRunner.manager.create(Order, {
          invoice: ulid(),
          payment_fee: 0,
          shipping_fee: 0,
          amount: payload.amount,
          total_amount,
          status: OrderStatus.CONVENIENCE_STORE,
        }),
      );

      await queryRunner.manager.insert(OrderLog, {
        status: order.status,
        description: `Purchase from ${payload.cstore}`,
        order,
      });

      await Promise.all(
        temporaryCart.map(async (cart: TTemporaryCart) => {
          //reduce product stock
          if (cart.variant_id) {
            const variant = await queryRunner.manager.findOneOrFail(
              ProductVariant,
              {
                where: { id: cart.variant_id },
                lock: { mode: 'pessimistic_write' },
              },
            );
            variant.stock -= cart.qty;
            if (variant.stock < 0) {
              await queryRunner.rollbackTransaction();
              throw new ErrorException({
                message: 'out of stock',
              });
            }
            await queryRunner.manager.update(
              ProductVariant,
              { id: variant.id },
              { stock: variant.stock },
            );
          } else {
            const product = await queryRunner.manager.findOneOrFail(Product, {
              where: { id: cart.product_id },
              lock: { mode: 'pessimistic_write' },
              relations: ['flash_sale'],
            });

            product.stock -= cart.qty;
            if (product.stock < 0) {
              await queryRunner.rollbackTransaction();
              throw new ErrorException({
                message: 'out of stock',
              });
            }
            await queryRunner.manager.update(
              Product,
              { id: product.id },
              { stock: product.stock },
            );
          }
          //end reduce product stock

          //create order items
          const item = await queryRunner.manager.save(
            queryRunner.manager.create(OrderItem, {
              img: cart.img,
              name: cart.name,
              price: cart.price,
              qty: cart.qty,
              note: cart.note,
              amount: cart.amount,
              weight: cart.weight,
              height: cart.height,
              width: cart.width,
              length: cart.length,
              order,
              product: { id: cart.product_id },
              variant: { id: cart.variant_id },
            }),
          );

          order_items.push(item);
          //end create order items
        }),
      );

      const currentDate = new Date();
      const expiredDate = new Date(currentDate);
      expiredDate.setDate(new Date().getDate() + 1);
      // const formattedExpiredDate = expiredDate.toISOString();

      // let payment_action: object = {};
      // const reference = '#PO-' + order.id;
      // await this.balanceService.mutation(
      //   {
      //     reference,
      //     type: BalanceType.DEBIT,
      //     name: BalanceName.ORDER_BALANCE,
      //     amount: order.total_amount,
      //     description: 'Purchase Order #' + order.invoice,
      //   },
      //   user,
      //   queryRunner,
      // );
      //create order payment
      await queryRunner.manager.insert(OrderPayment, {
        name: payment.name,
        provider: payment.provider,
        code: payment.code,
        fee: 0,
        // action: payment_action,
        expired_at: expiredDate,
        status: PaymentStatus.PAID,
        order,
      });
      //end create order payment

      //create shipping info
      await queryRunner.manager.insert(OrderShipping, {
        is_cod: false,
        consignee: {
          name: payload.name,
          phone_number: payload.phone,
        },
        is_insurance: payload.use_insurance,
        // destination: address.destination,
        // fee: courier.total_price,
        // insurance_fee: courier.insurance_fee,
        order,
      });
      //end create shipping info

      await queryRunner.commitTransaction();
      return { invoice: order.invoice };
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
