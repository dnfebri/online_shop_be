import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { DataSource, In, IsNull, Not, QueryRunner, Repository } from 'typeorm';
import {
  BalanceName,
  BalanceType,
  OrderStatus,
  PaymentStatus,
  RewardStatus,
} from 'src/enums';
import { OrderLog } from 'src/entities/order-log.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { User } from 'src/entities/user.entity';
import { ShipperService } from 'src/vendor/shipper/shipper.service';
import { OrderItem } from 'src/entities/order-item.entity';
import { ProductVariant } from 'src/entities/product-variant.entity';
import { Product } from 'src/entities/product.entity';
import { BalanceService } from '../balance/balance.service';
import { OrderPayment } from 'src/entities/order-payment.entity';
import { CacheService } from 'src/core/cache/cache.service';
import { Reward } from 'src/entities/reward.entity';
// import { WidgetTopAffiliateService } from 'src/app-backoffice/widget-top-affiliate/widget-top-affiliate.service';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { CoinStatus } from 'src/enums/coin.enum';
import { Coin } from 'src/entities/coin.entity';
import { CoinMutation } from 'src/entities/coin-mutation.entity';

@Injectable()
export class OrderService {
  private db = process.env.DB_PREFIX;
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    private shipperService: ShipperService,
    private readonly balanceService: BalanceService,
    private cacheService: CacheService,
    private datasource: DataSource, // private widgeTopAffiliateService: WidgetTopAffiliateService,
  ) {}

  async findAll(
    option: {
      limit: number;
      page: number;
      invoice?: string;
      status?: OrderStatus;
    },
    auth: User,
  ): Promise<[Order[], number]> {
    const [data, count] = await this.orderRepository.findAndCount({
      skip: (option.page - 1) * option.limit,
      take: option.limit,
      where: {
        invoice: option.invoice,
        status: option.status,
        user: { id: auth.id },
      },
      order: { id: 'DESC' },
      relations: { order_items: true },
    });

    return [data, count];
  }

  async findAllByID(
    paginationOptions: IPaginationOptions,
    id: string,
  ): Promise<[Order[], number]> {
    const [data, count] = await this.orderRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      where: { user: { id: id } },
      order: { id: 'DESC' },
      relations: { order_items: true },
    });

    return [data, count];
  }

  async tracking(invoice: string, auth: User) {
    const order = await this.orderRepository.findOne({
      where: {
        invoice: invoice,
        user: { id: auth.id },
        status: Not(
          In([OrderStatus.NEW, OrderStatus.PENDING, OrderStatus.CANCELED]),
        ),
      },
      relations: { shipping: true },
    });

    if (!order) throw new BadRequestException('Data not found');

    if (order.shipping) {
      const logs = order.shipping.tracking_logs;
      if (logs) return logs;
    }

    try {
      const key = `ORDER:TRACKING:${order.id}`;

      const data = await this.cacheService.get(key);

      if (!data) {
        const { trackings } = await this.shipperService.getOrder(order.invoice);
        const data = trackings.map((item: any) => {
          const { shipper_status } = item;
          return { status: shipper_status };
        });

        await this.cacheService.set(key, data, 3600);

        return data;
      }

      return data;
    } catch (error) {
      throw new BadRequestException('Data not found');
    }
  }

  async findOneByInvoice(
    invoice: string,
    auth: User,
  ): Promise<NullableType<Order>> {
    return await this.orderRepository.findOne({
      where: {
        invoice: invoice,
        user: { id: auth.id },
      },
      relations: [
        'order_items.product',
        'order_logs',
        'payment',
        'payment.payment',
        'shipping',
      ],
    });
  }

  async findByInvoice(invoice: string): Promise<NullableType<Order>> {
    return await this.orderRepository.findOne({
      where: {
        invoice: invoice,
      },
      relations: [
        'order_items.product',
        'order_logs',
        'payment',
        'payment.payment',
        'shipping',
      ],
    });
  }

  async checkNewOrder(auth: User) {
    const query = `SELECT COUNT(*) as order_total FROM ${this.db}.order WHERE order.user_id = '${auth.id}' AND order.status NOT IN('${OrderStatus.NEW}','${OrderStatus.PENDING}','${OrderStatus.COMPLAINT}','${OrderStatus.CANCELED}')`;
    return this.orderRepository.query(query);
  }

  async updateStatusByUser(
    auth: User,
    invoice: string,
    status: OrderStatus,
  ): Promise<Order> {
    const order = await this.findOneByInvoice(invoice, auth);

    if (!order) throw new BadRequestException('invalid order');

    if (status == OrderStatus.CANCELED) {
      if ([OrderStatus.NEW, OrderStatus.PENDING].includes(order.status)) {
        return await this.updateStatus(order.id, status);
      }
    } else if (status == OrderStatus.COMPLAINT) {
      if ([OrderStatus.SHIPPING, OrderStatus.RECIEVED].includes(order.status)) {
        return await this.updateStatus(order.id, status);
      }
    } else if (status == OrderStatus.COMPLETED) {
      if ([OrderStatus.RECIEVED].includes(order.status)) {
        return await this.updateStatus(order.id, status);
      }
    }

    throw new BadRequestException('invalid status');
  }

  async updateStatus(order_id: number, status: OrderStatus): Promise<Order> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = await queryRunner.manager.findOne(Order, {
        where: { id: order_id },
        relations: { user: true, payment: true, order_items: true },
        lock: { mode: 'pessimistic_write' },
      });

      if (!order) throw new Error('invalid order');

      const finals = [OrderStatus.COMPLETED, OrderStatus.CANCELED];

      if (finals.includes(order.status)) {
        throw new Error("can't update final status");
      }

      if (order.status == status) {
        throw new Error("can't update same status");
      }

      if (status == OrderStatus.CANCELED) {
        order.order_items.forEach(async (order_item: OrderItem) => {
          const item = await queryRunner.manager.findOneOrFail(OrderItem, {
            where: { id: order_item.id },
            relations: { variant: true, product: true },
          });

          //add product stock
          if (item.variant) {
            const variant = await queryRunner.manager.findOneOrFail(
              ProductVariant,
              {
                where: { id: item.variant.id },
                lock: { mode: 'pessimistic_write' },
              },
            );
            variant.stock += item.qty;
            await queryRunner.manager.update(
              ProductVariant,
              { id: variant.id },
              { stock: variant.stock },
            );
          } else if (item.product) {
            const product = await queryRunner.manager.findOneOrFail(Product, {
              where: { id: item.product.id },
              lock: { mode: 'pessimistic_write' },
            });
            product.stock += item.qty;
            await queryRunner.manager.update(
              Product,
              { id: product.id },
              { stock: product.stock },
            );
          }
          //end add product stock

          //canceled reward
          await queryRunner.manager.update(
            Reward,
            { order_item: item.id },
            { status: RewardStatus.CANCELED },
          );
          //end cancled reward

          //canceled coin
          if (item.product.bundling != null) {
            await queryRunner.manager.update(
              Coin,
              { order_item: item.id },
              { status: CoinStatus.CANCELED },
            );
          }
          //end cancled coin
        });

        const coin = await queryRunner.manager.findOne(Coin, {
          where: { order: { id: order.id } },
        });

        if (coin) {
          await queryRunner.manager.update(
            Coin,
            { order: { id: order.id } },
            { status: CoinStatus.CANCELED },
          );
        }

        if (order.payment.status == PaymentStatus.PAID) {
          //refund balance
          const reference = '#RF-' + order.id;
          await this.balanceService.mutation(
            {
              reference,
              type: BalanceType.CREDIT,
              name: BalanceName.ORDER_BALANCE,
              amount: order.total_amount - order.payment_fee,
              description: 'Refund Order #' + order.invoice,
            },
            order.user,
            queryRunner,
          );

          await queryRunner.manager.update(
            OrderPayment,
            { id: order.payment.id },
            { status: PaymentStatus.REFUND },
          );
          //end refund balance
        } else {
          await queryRunner.manager.update(
            OrderPayment,
            { id: order.payment.id },
            { status: PaymentStatus.EXPIRED },
          );
        }
      } else if (status == OrderStatus.COMPLETED) {
        let isNotCheckout: number = order.amount;
        let coinBalance: any[] = [];
        order.order_items.forEach(async (order_item: OrderItem) => {
          const item = await queryRunner.manager.findOneOrFail(OrderItem, {
            select: {
              product: {
                bundling: Not(IsNull()),
                id: true,
                minimum_item_calculation: true,
              },
            },
            where: { id: order_item.id },
            relations: [
              'product',
              'coins',
              'coins.user',
              'coins.user_referral',
            ],
          });
          //pending reward
          await queryRunner.manager.update(
            Reward,
            { order_item: item.id },
            { status: RewardStatus.PENDING },
          );
          //end pending reward

          //new coin
          if (
            item.product.bundling != null ||
            item.product.minimum_item_calculation != null
          ) {
            if (item.product.bundling) {
              isNotCheckout = isNotCheckout - item.qty * item.price;
            }
            if (item.product.minimum_item_calculation) {
              isNotCheckout =
                isNotCheckout -
                Math.floor(item.qty / item.product.minimum_item_calculation) *
                  item.product.minimum_item_calculation *
                  item.price;
            }
            const coins = item.coins;
            if (coins)
              await Promise.all(
                coins.map(async (coin: Coin) => {
                  // update order
                  coin.status = CoinStatus.DISBURSE;
                  await queryRunner.manager.save(coin);
                  const matchingObjects = coinBalance.filter(
                    (obj: any) => obj.id == coin.user.id,
                  );
                  if (matchingObjects.length > 0) {
                    coinBalance = coinBalance.map((obj) =>
                      obj.id === coin.user.id
                        ? {
                            id: coin.user.id,
                            value: obj.value + obj.amount,
                            amount: coin.amount,
                          }
                        : obj,
                    );
                  } else {
                    coinBalance.push({
                      id: coin.user.id,
                      value: coin.user.coin,
                      amount: coin.amount,
                    });
                  }
                  const reference = '#COIN-' + coin.id;
                  await this.coinMutation(
                    coin.user,
                    queryRunner,
                    {
                      reference,
                      amount: coin.amount,
                      description:
                        coin.user.id == coin.user_referral.id
                          ? `Pembelian Produk ${item.name} (${
                              item.product.bundling
                                ? item.qty
                                : Math.floor(
                                    item.qty /
                                      item.product.minimum_item_calculation,
                                  ) * item.product.minimum_item_calculation
                            }x)`
                          : `Pembelian Produk ${item.name} (${item.qty}x) Dari Member`,
                    },
                    coinBalance,
                  );
                }),
              );
          }

          //end new coin
        });

        const coins = await queryRunner.manager.find(Coin, {
          where: {
            order: {
              id: order.id,
            },
          },
          select: {
            order: {
              id: true,
              amount: true,
              order_items: {
                id: true,
                qty: true,
                // amount: true,
                price: true,
                product: {
                  id: true,
                  bundling: Not(IsNull()),
                  minimum_item_calculation: true,
                },
              },
            },
          },
          relations: [
            'user',
            'user_referral',
            'order',
            'order.order_items.product',
          ],
        });

        if (coins.length > 0) {
          await Promise.all(
            coins.map(async (coin: Coin) => {
              coin.status = CoinStatus.DISBURSE;
              await queryRunner.manager.save(coin);

              const matchingObjects = coinBalance.filter(
                (obj: any) => obj.id == coin.user.id,
              );

              if (matchingObjects.length > 0) {
                coinBalance = coinBalance.map((obj) =>
                  obj.id === coin.user.id
                    ? {
                        id: coin.user.id,
                        value: obj.value + obj.amount,
                        amount: coin.amount,
                      }
                    : obj,
                );
              } else {
                coinBalance.push({
                  id: coin.user.id,
                  value: coin.user.coin,
                  amount: coin.amount,
                });
              }

              const reference = '#COIN-' + coin.id;
              await this.coinMutation(
                coin.user,
                queryRunner,
                {
                  reference,
                  amount: coin.amount,
                  description:
                    coin.user.id == coin.user_referral.id
                      ? `Pembelian Produk Ecer Dengan Total Nilai Rp. ${isNotCheckout.toLocaleString(
                          'id-ID',
                        )}`
                      : `Pembelian Produk Ecer Dengan Total Nilai Rp. ${isNotCheckout.toLocaleString(
                          'id-ID',
                        )} Dari Member`,
                },
                coinBalance,
              );
            }),
          );
        }
      }

      //log status
      await queryRunner.manager.insert(OrderLog, {
        status,
        description: this.getDescriptionByStatus(status),
        order,
      });

      //update status order
      order.status = status;
      const update = await queryRunner.manager.save(order);
      order.user.id;

      await queryRunner.commitTransaction();

      return update;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException(error);
    }
  }

  private async coinMutation(
    auth: User,
    queryRunner: QueryRunner,
    payload: any,
    coin_balance,
  ) {
    const user = await queryRunner.manager.findOneOrFail(User, {
      where: { id: auth.id },
      lock: { mode: 'pessimistic_write' },
    });
    let before;
    coin_balance.map((coin_balance) => {
      if (auth.id == coin_balance.id) {
        before = coin_balance.value;
      }
    });

    const after = +before + +payload.amount;

    const coin = await queryRunner.manager.insert(CoinMutation, {
      reference: payload.reference,
      amount: payload.amount,
      before: before,
      after: after,
      description: payload.description,
      user: { id: user.id },
    });

    Object.assign(user, { coin: after });
    await queryRunner.manager.save(user);
    return coin;
  }

  private getDescriptionByStatus(status: OrderStatus) {
    return {
      [OrderStatus.PENDING]: 'Waiting for payment',
      [OrderStatus.NEW]: 'Payment successfully made',
      [OrderStatus.PREPARE]: 'Order being prepared',
      [OrderStatus.SHIPPING]: 'Order in transit to destination',
      [OrderStatus.RECIEVED]: 'Order received',
      [OrderStatus.COMPLAINT]: 'Order in complaint stage',
      [OrderStatus.COMPLETED]: 'Order completed',
      [OrderStatus.CANCELED]: 'Order canceled',
      default: `Status changed to ${status}.`,
    }[status];
  }
}
