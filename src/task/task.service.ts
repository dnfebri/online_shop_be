import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { CreateBalanceDto } from 'src/app-store/balance/dto/create-balance.dto';
import { BalanceMutation } from 'src/entities/balance-mutation.entity';
import { CoinMutation } from 'src/entities/coin-mutation.entity';
import { CoinSettings } from 'src/entities/coin-settings.entity';
import { Coin } from 'src/entities/coin.entity';
import { OrderItem } from 'src/entities/order-item.entity';
import { OrderLog } from 'src/entities/order-log.entity';
import { Order } from 'src/entities/order.entity';
import { Reward } from 'src/entities/reward.entity';
import { User } from 'src/entities/user.entity';
import { BalanceName, BalanceType, OrderStatus, RewardStatus } from 'src/enums';
import { CoinStatus } from 'src/enums/coin.enum';
import {
  DataSource,
  IsNull,
  LessThan,
  LessThanOrEqual,
  MoreThan,
  Not,
  QueryRunner,
} from 'typeorm';

@Injectable()
export class TasksService {
  constructor(private datasource: DataSource) {}

  private readonly logger = new Logger(TasksService.name);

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

  private getDate() {
    const currentDate = new Date();

    // Get year, month, and day
    const year = currentDate.getFullYear();
    const month = (currentDate.getMonth() + 1).toString().padStart(2, '0'); // Months are zero-based
    const day = currentDate.getDate().toString().padStart(2, '0');

    // Concatenate in the desired format
    const formattedDate = `${year}${month}${day}`;
    return formattedDate;
  }

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleExpiredCoin() {
    this.logger.debug('task: expired coin user');
    const queryRunner = this.datasource.createQueryRunner();

    await queryRunner.connect();

    const coinSettingExpired = await queryRunner.manager.findOne(CoinSettings, {
      where: {
        expired_at: LessThanOrEqual(new Date()),
        is_active: true,
      },
    });

    if (coinSettingExpired) {
      try {
        await queryRunner.startTransaction();
        const usersWithCoin = await queryRunner.manager.find(User, {
          where: {
            coin: MoreThan(0),
          },
        });

        await Promise.all(
          usersWithCoin.map(async (user: User, i: number) => {
            const reference = `#CEXP-${user.id
              .split('-')[1]
              .toUpperCase()}-${this.getDate()}-${i}`;

            await this.coinMutation(user, queryRunner, {
              reference: reference,
              amount: user.coin,
              description: `Coin Expired ${this.getDate()}-${i}`,
            });
          }),
        );

        coinSettingExpired.is_active = false;
        await queryRunner.manager.save(coinSettingExpired);
        await queryRunner.commitTransaction();

        this.logger.log(usersWithCoin.length + ' data updated');
      } catch (error) {
        await queryRunner.rollbackTransaction();
        this.logger.error(error);
        this.logger.error('task failed');
      } finally {
        await queryRunner.release();
      }
    } else {
      await queryRunner.release();
      this.logger.log('nothing to update');
    }
  }

  private async coinMutationV2(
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

  async coinMutation(auth: User, queryRunner: QueryRunner, payload: any) {
    const user = await queryRunner.manager.findOneOrFail(User, {
      where: { id: auth.id },
      lock: { mode: 'pessimistic_write' },
    });

    const before = user.coin;
    const after = 0;

    const coin = await queryRunner.manager.save(CoinMutation, {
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

  @Cron(CronExpression.EVERY_MINUTE)
  async handleOrderUpdate() {
    this.logger.debug('task: update order status RECEIVED -> COMPLETED');
    const queryRunner = this.datasource.createQueryRunner();

    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    await queryRunner.connect();

    const isUpdate = await queryRunner.manager.findOne(Order, {
      where: {
        status: OrderStatus.RECIEVED,
        audit_trail: {
          updated_at: LessThan(oneDayAgo),
        },
      },
      order: { id: 'DESC' },
    });

    if (isUpdate) {
      try {
        await queryRunner.startTransaction();
        const orders = await queryRunner.manager.find(Order, {
          where: {
            status: OrderStatus.RECIEVED,
            audit_trail: {
              updated_at: LessThan(oneDayAgo),
            },
          },
          order: { id: 'DESC' },
          // relations: { order_items: true, user: true },
          relations: ['order_items', 'user', 'order_items.product'],
          lock: { mode: 'pessimistic_write' },
        });

        let coinBalance: any[] = [];

        await Promise.all(
          orders.map(async (order: Order) => {
            let isNotCheckout: number = order.amount;
            // update order
            order.status = OrderStatus.COMPLETED;
            await queryRunner.manager.save(order);

            await Promise.all(
              order.order_items.map(async (order_item: OrderItem) => {
                const item = await queryRunner.manager.findOneOrFail(
                  OrderItem,
                  {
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
                  },
                );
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
                      Math.floor(
                        item.qty / item.product.minimum_item_calculation,
                      ) *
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
                        await this.coinMutationV2(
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
                                            item.product
                                              .minimum_item_calculation,
                                        ) *
                                        item.product.minimum_item_calculation
                                  }x)`
                                : `Pembelian Produk ${item.name} (${item.qty}x) Dari Member`,
                          },
                          coinBalance,
                        );
                      }),
                    );
                }
                await queryRunner.manager.update(
                  Reward,
                  { order_item: order_item.id, status: RewardStatus.NEW },
                  { status: RewardStatus.PENDING },
                );
              }),
            );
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
                  await this.coinMutationV2(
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
            await queryRunner.manager.insert(OrderLog, {
              status: order.status,
              description: this.getDescriptionByStatus(order.status),
              order,
            });
          }),
        );

        await queryRunner.commitTransaction();

        this.logger.log(orders.length + ' data updated');
      } catch (error) {
        await queryRunner.rollbackTransaction();
        // this.logger.error(error);
        this.logger.error('task failed');
      } finally {
        await queryRunner.release();
      }
    } else {
      await queryRunner.release();
      this.logger.log('nothing to update');
    }
  }

  @Cron(CronExpression.EVERY_MINUTE, { name: 'disburse-reward' })
  async handleRewardUpdate() {
    this.logger.debug('task: update reward status PENDING -> DISBURSE');
    const queryRunner = this.datasource.createQueryRunner();

    const oneDayAgo = new Date();
    oneDayAgo.setDate(oneDayAgo.getDate() - 1);

    await queryRunner.connect();

    const isUpdate = await queryRunner.manager.findOne(Reward, {
      where: {
        status: RewardStatus.PENDING,
        audit_trail: {
          updated_at: LessThan(oneDayAgo),
        },
      },
      order: { id: 'DESC' },
    });

    if (isUpdate) {
      try {
        await queryRunner.startTransaction();
        const rewards = await queryRunner.manager.find(Reward, {
          where: {
            status: RewardStatus.PENDING,
            audit_trail: {
              updated_at: LessThan(oneDayAgo),
            },
          },
          order: { id: 'DESC' },
          relations: { user: true },
          lock: { mode: 'pessimistic_write' },
        });

        let balance: any[] = [];

        await Promise.all(
          rewards.map(async (reward: Reward) => {
            // update order
            reward.status = RewardStatus.DISBURSE;
            await queryRunner.manager.save(reward);

            const matchingObjects = balance.filter(
              (obj: any) => obj.id == reward.user.id,
            );

            if (matchingObjects.length > 0) {
              balance = balance.map((obj) =>
                obj.id === reward.user.id
                  ? {
                      id: reward.user.id,
                      value: obj.value + obj.amount,
                      amount: reward.amount,
                    }
                  : obj,
              );
            } else {
              balance.push({
                id: reward.user.id,
                value: reward.user.balance,
                amount: reward.amount,
              });
            }

            const reference = '#RWRD-' + reward.id;
            await this.mutation(
              {
                reference,
                type: BalanceType.CREDIT,
                name: BalanceName.COMITION_BALANCE,
                amount: reward.amount,
                description: 'Reward #' + reward.id,
              },
              reward.user,
              queryRunner,
              balance,
            );
          }),
        );
        await queryRunner.commitTransaction();

        this.logger.log(rewards.length + ' data updated');
      } catch (error) {
        await queryRunner.rollbackTransaction();
        // this.logger.error(error);
        this.logger.error('task failed');
      } finally {
        await queryRunner.release();
      }
    } else {
      await queryRunner.release();
      this.logger.log('nothing to update');
    }
  }

  async mutation(
    payload: CreateBalanceDto,
    auth: User,
    queryRunner: QueryRunner,
    user_balance: { id: string; value: number }[],
  ): Promise<BalanceMutation> {
    //lock balance
    let before;
    const user = await queryRunner.manager.findOneOrFail(User, {
      where: { id: auth.id },
      lock: { mode: 'pessimistic_write' },
    });

    user_balance.map((user_balance) => {
      if (auth.id == user_balance.id) {
        before = user_balance.value;
      }
    });
    let after: number;

    if (payload.type == BalanceType.CREDIT) {
      after = before + payload.amount;
    } else {
      after = before - payload.amount;
    }

    const balance = await queryRunner.manager.save(BalanceMutation, {
      reference: payload.reference,
      type: payload.type,
      amount: payload.amount,
      before,
      after,
      description: payload.description,
      user: { id: user.id },
    });

    //unlock balance
    Object.assign(user, { balance: after });
    await queryRunner.manager.save(user);

    return balance;
  }
}
