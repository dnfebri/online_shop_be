import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Not, Repository } from 'typeorm';
import { OrderStatus, RewardStatus } from 'src/enums';
import { Reward } from 'src/entities/reward.entity';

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
  }): Promise<[Reward[], number]> {
    const [data, count] = await this.rewardRepository.findAndCount({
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
        order_item: { order: { status: Not(OrderStatus.PENDING) } },
      },
      relations: {
        user: true,
        user_referral: true,
        balance_mutation: true,
        order_item: true,
      },
      order: { id: 'DESC' },
    });
    return [data, count];
  }
}
