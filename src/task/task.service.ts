import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { RewardService } from 'src/app-backoffice/reward/reward.service';
import { BalanceService } from 'src/app-store/balance/balance.service';
import { OrderItem } from 'src/entities/order-item.entity';
import { Order } from 'src/entities/order.entity';
import { Reward } from 'src/entities/reward.entity';
import { BalanceType, OrderStatus, RewardStatus } from 'src/enums';
import { SocketService } from 'src/socket/socket.service';
import { DataSource, LessThan } from 'typeorm';

@Injectable()
export class TasksService {
  constructor(
    private datasource: DataSource,
    private readonly balanceService: BalanceService,
    private readonly rewardService: RewardService,
    private readonly notificationGateway: SocketService,
  ) {}

  private readonly logger = new Logger(TasksService.name);

  // @Cron('45 * * * * *')
  // handleCron() {
  //   this.logger.debug('Called when the second is 45');
  // }

  // @Cron('*/20 * * * * *', { name: 'update-order' })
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
          relations: { order_items: true, user: true },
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
              }),
            );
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

        await Promise.all(
          rewards.map(async (reward: Reward) => {
            // update order
            reward.status = RewardStatus.DISBURSE;
            await queryRunner.manager.save(reward);

            const reference = '#RWRD-' + reward.id;
            await this.balanceService.mutation(
              {
                reference,
                type: BalanceType.CREDIT,
                amount: reward.amount,
                description: 'Reward #' + reward.id,
              },
              reward.user,
              queryRunner,
            );
          }),
        );

        await queryRunner.commitTransaction();

        const top_ten = this.rewardService.getTopAffiliate();
        console.log(top_ten);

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
}
