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
import { CreatePurchaseDto } from './dto/create-purchase.dto';

@Injectable()
export class PurchaseService {
  constructor(
    private datasource: DataSource,
    private readonly productService: ProductService,
    private readonly paymentsService: PaymentsService,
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

  async makeOrderRequest() {
    return await this.paymentsService.findMany(
      { group: PaymentGroup.CONVENIENCE_STORE },
      { id: 'DESC' },
      {
        id: true,
        name: true,
        provider: true,
        group: true,
        code: true,
        img: true,
        fee_flat: true,
        fee_percentage: true,
      },
    );
  }

  async getAllProduct(): Promise<Product[]> {
    return await this.productService.findMany(
      { is_active: true },
      {
        id: true,
        slug: true,
        name: true,
        imgs: true,
        price: true,
        stock: true,
        variants: true,
        flash_sale: true,
      },
    );
  }

  async createOrder(payload: CreatePurchaseDto): Promise<object> {
    const products = payload.buy_products
      .map((item) => item.productId)
      .filter((e) => e !== undefined);
    const qtys = payload.buy_products
      .map((item) => item.qty)
      .filter((e) => e !== undefined);
    if (products.length !== qtys.length)
      throw new BadRequestException('make sure productId and qty have values');

    const order_items: OrderItem[] = [];
    const findProducts = await this.productService.findMany({
      id: In(products),
    });
    const temporaryCart = findProducts.map((product) => {
      const qty = payload.buy_products.find(
        (q) => q.productId === product.id,
      )?.qty;
      return this.getFillProduct(product, qty ?? 0);
    });
    const total_amount = temporaryCart.reduce(
      (sum, item) => sum + item.amount,
      0,
    );
    const payment = await this.paymentsService.findOne({
      id: +payload.payment_id,
      group: PaymentGroup.CONVENIENCE_STORE,
    });
    if (!payment) {
      throw new BadRequestException('invalid Payment');
    }
    const courier = {
      logistic: {
        id: payment.id,
        name: payment.name,
        logo_url: payment.img,
        code: payment.code,
        company_name: payment.name,
      },
      rate: {
        id: 4,
        name: `Pembelian Di ${payment.name}`,
        type: 'Manual',
        description: `Pembelian Di ${payment.name}`,
        full_description: '',
        is_hubless: true,
        is_drop_off: false,
      },
      min_day: 2,
      max_day: 3,
      total_price: 0,
      insurance_fee: 0,
      must_use_insurance: false,
      courier_hash: 'local:MARKETPLACE_ONLINE',
    };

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
          amount: total_amount,
          total_amount,
          status: OrderStatus.CONVENIENCE_STORE,
        }),
      );

      await queryRunner.manager.insert(OrderLog, {
        status: order.status,
        description: `Purchase from ${payment.name}`,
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
        courier: {
          logistic_logo_url: courier.logistic.logo_url,
          logistic_name: courier.logistic.name,
          rate_id: courier.rate.id,
          rate_name: courier.rate.name,
          rate_type: courier.rate.type,
          min_day: courier.min_day,
          max_day: courier.max_day,
        },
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
