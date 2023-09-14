import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RewardStatus } from 'src/enums';
import { Reward } from 'src/entities/reward.entity';
import { User } from 'src/entities/user.entity';

@Injectable()
export class RewardService {
  constructor(
    @InjectRepository(Reward)
    private rewardRepository: Repository<Reward>,
  ) {}

  async findAll(option: {
    limit: number;
    page: number;
    user_id?: string;
    reference?: string;
    status?: RewardStatus;
  }): Promise<Reward[]> {
    return await this.rewardRepository.find({
      skip: (option.page - 1) * option.limit,
      take: option.limit,
      select: {
        user: {
          id: true,
          name: true,
        },
        user_referral: {
          id: true,
          name: true,
        },
        balance_mutation: {
          id: true,
          reference: true,
        },
        order_item: {
          img: true,
          name: true,
          qty: true,
        },
      },
      where: {
        balance_mutation: { reference: option.reference },
        status: option.status,
        user: { id: option.user_id },
      },
      relations: {
        user: true,
        user_referral: true,
        balance_mutation: true,
        order_item: true,
      },
      order: { id: 'DESC' },
    });
  }

  async getTopAffiliate() {
    return this.rewardRepository
      .createQueryBuilder('reward')
      .select('user.id', 'user_id')
      .addSelect('user.name', 'name')
      .addSelect('SUM(reward.amount)', 'total_reward_amount')
      .leftJoin(User, 'user', 'user.id = reward.user_id')
      .groupBy('user.id')
      .orderBy('total_reward_amount', 'DESC')
      .take(10)
      .getRawMany();
  }
}
