import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { WidgetTopAffiliateService } from 'src/app-backoffice/widget-top-affiliate/widget-top-affiliate.service';
import { CreateBalanceDto } from 'src/app-store/balance/dto/create-balance.dto';
import { BalanceMutation } from 'src/entities/balance-mutation.entity';
import { CoinMutation } from 'src/entities/coin-mutation.entity';
import { CoinSettings } from 'src/entities/coin-settings.entity';
// import { CoinMutation } from 'src/entities/coin-mutation.entity';
import { Coin } from 'src/entities/coin.entity';
import { OrderItem } from 'src/entities/order-item.entity';
import { Order } from 'src/entities/order.entity';
import { Reward } from 'src/entities/reward.entity';
import { User } from 'src/entities/user.entity';
import { BalanceName, BalanceType, OrderStatus, RewardStatus } from 'src/enums';
import { CoinStatus } from 'src/enums/coin.enum';
import {
  DataSource,
  LessThan,
  LessThanOrEqual,
  MoreThan,
  QueryRunner,
} from 'typeorm';

@Injectable()
export class TasksService {
  constructor(
    private datasource: DataSource,
    private readonly widgeTopAffiliateService: WidgetTopAffiliateService,
  ) {}

  private readonly logger = new Logger(TasksService.name);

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
        console.log(error);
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
