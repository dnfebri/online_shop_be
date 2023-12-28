import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { WidgetTopAffiliateService } from 'src/app-backoffice/widget-top-affiliate/widget-top-affiliate.service';
import { CreateBalanceDto } from 'src/app-store/balance/dto/create-balance.dto';
import { BalanceMutation } from 'src/entities/balance-mutation.entity';
// import { CoinMutation } from 'src/entities/coin-mutation.entity';
import { Coin } from 'src/entities/coin.entity';
import { OrderItem } from 'src/entities/order-item.entity';
import { Order } from 'src/entities/order.entity';
import { Reward } from 'src/entities/reward.entity';
import { User } from 'src/entities/user.entity';
import { BalanceName, BalanceType, OrderStatus, RewardStatus } from 'src/enums';
import { CoinStatus } from 'src/enums/coin.enum';
import { DataSource, LessThan, QueryRunner } from 'typeorm';

@Injectable()
export class TasksService {
  constructor(
    private datasource: DataSource,
    private readonly widgeTopAffiliateService: WidgetTopAffiliateService,
  ) {}

  private readonly logger = new Logger(TasksService.name);

  @Cron(CronExpression.EVERY_10_SECONDS)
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

        await Promise.all(
          orders.map(async (order: Order) => {
            // update order
            order.status = OrderStatus.COMPLETED;
            await queryRunner.manager.save(order);

            await Promise.all(
              order.order_items.map(async (order_item: OrderItem) => {
                await queryRunner.manager.update(
                  Reward,
                  { order_item: order_item.id, status: RewardStatus.NEW },
                  { status: RewardStatus.PENDING },
                );
                //new coin
                if (order_item.product.bundling != null) {
                  await queryRunner.manager.update(
                    Coin,
                    { order_item: order_item.id },
                    { status: CoinStatus.NEW },
                  );
                }
                //end new coin
              }),
            );
            const coin = await queryRunner.manager.findOne(Coin, {
              where: { order: { id: order.id } },
            });
            if (coin) {
              await queryRunner.manager.update(
                Coin,
                { order: { id: order.id } },
                { status: CoinStatus.NEW },
              );
            }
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

  @Cron(CronExpression.EVERY_10_SECONDS, { name: 'disburse-reward' })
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

  // @Cron(CronExpression.EVERY_10_SECONDS, { name: 'disburse-coin' })
  // async handleCoinUpdate() {
  //   this.logger.debug('task: update coin status NEW -> DISBURSE');
  //   const queryRunner = this.datasource.createQueryRunner();

  //   const oneDayAgo = new Date();
  //   oneDayAgo.setDate(oneDayAgo.getDate() - 1);

  //   await queryRunner.connect();

  //   const isUpdate = await queryRunner.manager.findOne(Coin, {
  //     where: {
  //       status: CoinStatus.NEW,
  //       audit_trail: {
  //         updated_at: LessThan(oneDayAgo),
  //       },
  //     },
  //     order: { id: 'DESC' },
  //   });

  //   if (isUpdate) {
  //     try {
  //       await queryRunner.startTransaction();
  //       const coins = await queryRunner.manager.find(Coin, {
  //         where: {
  //           status: CoinStatus.NEW,
  //           audit_trail: {
  //             updated_at: LessThan(oneDayAgo),
  //           },
  //         },
  //         order: { id: 'DESC' },
  //         relations: { user: true },
  //         lock: { mode: 'pessimistic_write' },
  //       });

  //       let coinBalance: any[] = [];

  //       await Promise.all(
  //         coins.map(async (coin: Coin) => {
  //           // update order
  //           coin.status = CoinStatus.DISBURSE;
  //           await queryRunner.manager.save(coin);

  //           const matchingObjects = coinBalance.filter(
  //             (obj: any) => obj.id == coin.user.id,
  //           );

  //           if (matchingObjects.length > 0) {
  //             coinBalance = coinBalance.map((obj) =>
  //               obj.id === coin.user.id
  //                 ? {
  //                     id: coin.user.id,
  //                     value: obj.value + obj.amount,
  //                     amount: coin.amount,
  //                   }
  //                 : obj,
  //             );
  //           } else {
  //             coinBalance.push({
  //               id: coin.user.id,
  //               value: coin.user.coin,
  //               amount: coin.amount,
  //             });
  //           }

  //           const reference = '#COIN-' + coin.id;
  //           await this.coinMutation(
  //             coin.user,
  //             queryRunner,
  //             {
  //               reference,
  //               amount: coin.amount,
  //               description: 'Coin #' + coin.id,
  //             },
  //             coinBalance,
  //           );
  //         }),
  //       );
  //       await queryRunner.commitTransaction();

  //       this.logger.log(coins.length + ' data updated');
  //     } catch (error) {
  //       console.log(error);
  //       await queryRunner.rollbackTransaction();
  //       // this.logger.error(error);
  //       this.logger.error('task failed');
  //     } finally {
  //       await queryRunner.release();
  //     }
  //   } else {
  //     await queryRunner.release();
  //     this.logger.log('nothing to update');
  //   }
  // }

  // async coinMutation(
  //   auth: User,
  //   queryRunner: QueryRunner,
  //   payload: any,
  //   coin_balance,
  // ) {
  //   const user = await queryRunner.manager.findOneOrFail(User, {
  //     where: { id: auth.id },
  //     lock: { mode: 'pessimistic_write' },
  //   });
  //   let before;
  //   coin_balance.map((coin_balance) => {
  //     if (auth.id == coin_balance.id) {
  //       before = coin_balance.value;
  //     }
  //   });

  //   const after = +before + +payload.amount;

  //   const coin = await queryRunner.manager.insert(CoinMutation, {
  //     reference: payload.reference,
  //     amount: payload.amount,
  //     before: before,
  //     after: after,
  //     description: payload.description,
  //     user: { id: user.id },
  //   });

  //   Object.assign(user, { coin: after });
  //   console.log(after);
  //   await queryRunner.manager.save(user);
  //   return coin;
  // }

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
