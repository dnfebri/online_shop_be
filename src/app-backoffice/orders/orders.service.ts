import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import {
  Between,
  DataSource,
  In,
  IsNull,
  LessThanOrEqual,
  Like,
  MoreThan,
  Not,
  QueryRunner,
  Repository,
} from 'typeorm';
import { OrderFilter, TPurcaseOrderFilter } from './order.interface';
import {
  BalanceName,
  BalanceType,
  OrderStatus,
  PaymentStatus,
  RewardStatus,
} from 'src/enums';
import { OrderLog } from 'src/entities/order-log.entity';
import { ProductVariant } from 'src/entities/product-variant.entity';
import { Product } from 'src/entities/product.entity';
import { OrderPayment } from 'src/entities/order-payment.entity';
// import { BalanceService } from '../balance/balance.service';
import { OrderItem } from 'src/entities/order-item.entity';
import { ShipperService } from 'src/vendor/shipper/shipper.service';
import { OrderShipping } from 'src/entities/order-shipping.entity';
import { Reward } from 'src/entities/reward.entity';
import { BalanceService } from 'src/app-store/balance/balance.service';
import { WidgetTopAffiliate } from 'src/entities/widget-top-affiliate.entity';
import { NewCustomer } from 'src/entities/new-customer.entity';
import { OrderService } from 'src/app-store/order/order.service';
import { CoinStatus } from 'src/enums/coin.enum';
import { Coin } from 'src/entities/coin.entity';
import { SUM_RANK_COMITION } from 'src/shared/constants/sum-rank-query.constant';
import { CoinMutation } from 'src/entities/coin-mutation.entity';
import { User } from 'src/entities/user.entity';
import { getDeepDiff } from 'src/shared/utils/deep-diff.helper';
import { updateLog } from 'src/shared/utils/log-action.helper';
import { ModuleName } from 'src/enums/module-name.enum';
import { ACTION_TYPE } from 'src/enums/log.enum';
import { Admin } from 'src/entities/admin.entity';
import { AdminActivity } from 'src/entities/admin-activity.entity';

@Injectable()
export class OrdersService {
  private db = process.env.DB_PREFIX;
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    private readonly balanceService: BalanceService,
    private shipperService: ShipperService,
    private datasource: DataSource,
    private readonly orderStoreService: OrderService,
  ) {}

  async getExportData(): Promise<Order[]> {
    return await this.ordersRepository.find({
      select: {
        user: { id: true, name: true },
        shipping: { id: true, courier: { logistic_name: true } },
        order_items: { name: true, qty: true },
        invoice: true,
        amount: true,
        total_amount: true,
        audit_trail: { created_at: true },
      },
      where: {
        status: Not(
          In([
            OrderStatus.PENDING,
            OrderStatus.NEW,
            OrderStatus.COMPLAINT,
            OrderStatus.CANCELED,
          ]),
        ),
      },
      relations: { user: true, shipping: true, order_items: true },
    });
  }

  async findManyWithPagination(
    filter: OrderFilter,
  ): Promise<[Order[], number]> {
    let startDate;
    let endDate;
    if (filter.created_at) {
      const parts = filter.created_at[0].toString().split(/[/\s:]+/);
      const parts2 = filter.created_at[1].toString().split(/[/\s:]+/);

      const formattedDate =
        parts[2] +
        '-' +
        parts[1] +
        '-' +
        parts[0] +
        ' ' +
        parts[3] +
        ':' +
        parts[4];

      const formattedDate2 =
        parts2[2] +
        '-' +
        parts2[1] +
        '-' +
        parts2[0] +
        ' ' +
        parts2[3] +
        ':' +
        parts2[4];

      startDate = formattedDate + ':00.000000';
      endDate = formattedDate2 + ':00.000000';
    }

    try {
      const [data, count] = await this.ordersRepository.findAndCount({
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
        select: {
          user: { id: true, name: true, phone: true },
          payment: { name: true, status: true },
          shipping: {
            reference_id: true,
            is_cod: true,
            is_insurance: true,
            insurance_fee: true,
            fee: true,
            courier: {
              logistic_logo_url: true,
              logistic_name: true,
              rate_name: true,
            },
          },
        },
        relations: {
          payment: true,
          shipping: true,
          user: true,
        },
        where: {
          user: { name: filter.user ? Like(`%${filter.user}%`) : undefined },
          invoice: Like(`%${filter.invoice ?? ''}%`),
          status: filter.status,
          audit_trail: {
            created_at: filter.created_at && Between(startDate, endDate),
          },
        },
        order: { id: 'desc' },
      });
      return [data, count];
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findManyWithPaginationPurchaseOrder(
    filter: TPurcaseOrderFilter,
  ): Promise<[Order[], number]> {
    let startDate;
    let endDate;
    if (filter.created_at) {
      const parts = filter.created_at[0].toString().split(/[/\s:]+/);
      const parts2 = filter.created_at[1].toString().split(/[/\s:]+/);

      const formattedDate =
        parts[2] +
        '-' +
        parts[1] +
        '-' +
        parts[0] +
        ' ' +
        parts[3] +
        ':' +
        parts[4];

      const formattedDate2 =
        parts2[2] +
        '-' +
        parts2[1] +
        '-' +
        parts2[0] +
        ' ' +
        parts2[3] +
        ':' +
        parts2[4];

      startDate = formattedDate + ':00.000000';
      endDate = formattedDate2 + ':00.000000';
    }

    try {
      const [data, count] = await this.ordersRepository.findAndCount({
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
        select: {
          user: { id: true, name: true, phone: true },
          payment: { name: true, status: true },
          shipping: {
            reference_id: true,
            is_cod: true,
            is_insurance: true,
            insurance_fee: true,
            fee: true,
            courier: {
              logistic_logo_url: true,
              logistic_name: true,
              rate_name: true,
            },
          },
        },
        relations: {
          payment: true,
          shipping: true,
          user: true,
        },
        where: {
          invoice: Like(`%${filter.invoice ?? ''}%`),
          status: OrderStatus.CONVENIENCE_STORE,
          audit_trail: {
            created_at: filter.created_at && Between(startDate, endDate),
          },
        },
        order: { id: 'desc' },
      });
      return [data, count];
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findOne(condition: EntityCondition<Order>): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: condition,
      relations: {
        shipping: true,
        payment: true,
        order_items: true,
        order_logs: true,
      },
    });

    if (!order) {
      throw new BadRequestException('invalid order');
    }

    return order;
  }

  async updateStatus(
    order_id: number,
    status: OrderStatus,
    admin: Admin,
  ): Promise<Order> {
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

      const meta = getDeepDiff({ status: order.status }, { status: status });

      const finals = [OrderStatus.COMPLETED, OrderStatus.CANCELED];

      if (finals.includes(order.status)) {
        throw new Error("can't update final status");
      }

      if (order.status == status) {
        throw new Error("can't update same status");
      }

      const user = order.user;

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

        //refund balance
        if (order.payment.status == PaymentStatus.PAID) {
          const reference = '#RF-' + order.id;
          await this.balanceService.mutation(
            {
              reference,
              type: BalanceType.CREDIT,
              name: BalanceName.ORDER_BALANCE,
              amount: order.total_amount - order.payment_fee,
              description: 'Refund Order #' + order.invoice,
            },
            user,
            queryRunner,
          );

          await queryRunner.manager.update(
            OrderPayment,
            { id: order.payment.id },
            { status: PaymentStatus.REFUND },
          );
        }
        //end refund balance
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

      const thisPeriode = await queryRunner.manager.findOne(
        WidgetTopAffiliate,
        {
          where: {
            start: LessThanOrEqual(new Date()),
            end: MoreThan(new Date()),
          },
        },
      );

      if (thisPeriode != null) {
        const leaderboard = await queryRunner.manager.query(SUM_RANK_COMITION);
        thisPeriode.top_ten = leaderboard;
        await queryRunner.manager.save(thisPeriode);
      }
      /**
       * END SUM LEADERBOARD
       */

      if (status == OrderStatus.PREPARE || status == OrderStatus.RECIEVED) {
        const checkOrder = await this.orderStoreService.checkNewOrder(
          order.user,
        );
        if (checkOrder[0].order_total == 0) {
          await queryRunner.manager.insert(NewCustomer, {
            // name: `${user.name}`,
            user: user,
          });
        }
      }

      await queryRunner.manager.insert(AdminActivity, {
        action: updateLog(ModuleName.ORDER, order.invoice),
        action_type: ACTION_TYPE.UPDATE,
        meta,
        admin,
      });

      await queryRunner.commitTransaction();

      return update;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException(error);
    } finally {
      await queryRunner.release();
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

  private getSummary(status: string, condition = '', date: Date[] = []) {
    let day_condition = 'AND DATE(updated_at) = CURDATE()';
    let date_condition = '';

    let startDate;
    let endDate;
    if (date) day_condition = '';

    if (date.length > 0) {
      const parts = date[0].toString().split(/[/\s:]+/);
      const parts2 = date[1].toString().split(/[/\s:]+/);

      const formattedDate =
        parts[2] +
        '-' +
        parts[1] +
        '-' +
        parts[0] +
        ' ' +
        parts[3] +
        ':' +
        parts[4];

      const formattedDate2 =
        parts2[2] +
        '-' +
        parts2[1] +
        '-' +
        parts2[0] +
        ' ' +
        parts2[3] +
        ':' +
        parts2[4];

      startDate = formattedDate + ':00.000000';
      endDate = formattedDate2 + ':00.000000';
      date_condition = `AND DATE(updated_at) >= '${startDate}' AND DATE(updated_at) <= '${endDate}'`;
      day_condition = '';
    }

    if (condition != '') {
      if (condition === 'today')
        day_condition = 'AND DATE(updated_at) = CURDATE()';
      if (condition === 'yesterday')
        day_condition =
          'AND DATE(updated_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
      if (condition === 'week')
        day_condition = 'AND YEARWEEK(updated_at, 1) = YEARWEEK(CURDATE(), 1)';
    }

    const query = `
     SELECT IFNULL(SUM(order.amount), 0) AS sum_total_amount,
             COUNT(order.id) AS count
      FROM ${this.db}.order
      WHERE status = '${status}'
      ${day_condition}
      ${date_condition};
    `;
    return this.ordersRepository.query(query);
  }

  async summary(condition: string, date: Date[] = []) {
    const completed = await this.getSummary('completed', condition, date);
    const pending = await this.getSummary('pending', condition, date);
    const newOrder = await this.getSummary('new', condition, date);
    const prepare = await this.getSummary('prepare', condition, date);
    const shipping = await this.getSummary('shipping', condition, date);
    const received = await this.getSummary('recieved', condition, date);
    const complaint = await this.getSummary('complaint', condition, date);
    const canceled = await this.getSummary('canceled', condition, date);

    const order = [
      {
        status: 'completed',
        count: completed[0].count,
        sum_total_amount: completed[0].sum_total_amount,
      },
      {
        status: 'new',
        count: newOrder[0].count,
        sum_total_amount: newOrder[0].sum_total_amount,
      },
      {
        status: 'pending',
        count: pending[0].count,
        sum_total_amount: pending[0].sum_total_amount,
      },
      {
        status: 'prepare',
        count: prepare[0].count,
        sum_total_amount: prepare[0].sum_total_amount,
      },
      {
        status: 'shipping',
        count: shipping[0].count,
        sum_total_amount: shipping[0].sum_total_amount,
      },
      {
        status: 'recieved',
        count: received[0].count,
        sum_total_amount: received[0].sum_total_amount,
      },
      {
        status: 'complaint',
        count: complaint[0].count,
        sum_total_amount: complaint[0].sum_total_amount,
      },
      {
        status: 'canceled',
        count: canceled[0].count,
        sum_total_amount: canceled[0].sum_total_amount,
      },
    ];

    return order;
  }

  async getShipperOrder(id: number) {
    const order = await this.findOne({ id });
    return this.shipperService.getOrder(order.invoice);
  }

  async createShipperOrder(id: number, admin: Admin): Promise<OrderShipping> {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
    const order = await queryRunner.manager.findOneOrFail(Order, {
      where: { id: id },
      relations: { shipping: true, order_items: true },
      lock: { mode: 'pessimistic_write' },
    });
    try {
      const {
        consignee,
        consigner,
        courier,
        is_cod,
        is_insurance,
        destination,
        origin,
      } = order.shipping;

      const items = order.order_items.map((item) => ({
        name: item.name,
        qty: item.qty,
        price: item.price,
      }));

      const { price, weight, height, width, length } = await this.calculateSum(
        order.order_items,
      );

      const payload = {
        consignee,
        consigner,
        courier: {
          cod: is_cod,
          rate_id: courier.rate_id,
          use_insurance: is_insurance,
        },
        external_id: order.invoice,
        coverage: 'domestic',
        payment_type: 'cash',
        destination,
        origin,
        package: {
          package_type: 2,
          items,
          price,
          height,
          length,
          weight: Number(weight.toFixed(4)),
          width,
        },
      };

      // return payload;

      const shipper = await this.shipperService.createOrder(payload);
      if (shipper.status === 500) {
        throw new Error(JSON.stringify(shipper.response));
      }

      order.shipping.reference_id = shipper.order_id;
      const res = await queryRunner.manager.save(order.shipping);
      await queryRunner.manager.insert(AdminActivity, {
        action: `order -> shipper -> ${order.invoice}`,
        action_type: ACTION_TYPE.CREATE,
        admin,
      });
      await queryRunner.commitTransaction();
      return res;
    } catch (error) {
      console.log(error);
      await queryRunner.rollbackTransaction();
      throw new BadRequestException(error);
    } finally {
      await queryRunner.release();
    }
    // const order = await this.findOne({ id });

    // return this.ordersShippingRepository.save(order.shipping);
  }

  calculateSum(orderItems: OrderItem[]) {
    return orderItems.reduce(
      (data, item) => {
        data.price += item.qty * item.price;
        data.weight += (item.qty * item.weight) / 1000;
        data.height += item.qty * item.height;
        data.width += item.qty * item.width;
        data.length += item.qty * item.length;
        return data;
      },
      { price: 0, weight: 0, height: 0, width: 0, length: 0 },
    );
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
