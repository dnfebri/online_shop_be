import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { BalanceMutation } from 'src/entities/balance-mutation.entity';
import { User } from 'src/entities/user.entity';
import { Repository } from 'typeorm';
import { BalanceType } from 'src/enums';
// import { CreateBalanceDto } from './dto/create-balance.dto';

@Injectable()
export class BalanceService {
  constructor(
    @InjectRepository(BalanceMutation)
    private balanceMutationRepository: Repository<BalanceMutation>,
  ) {}

  async findAll(option: {
    limit: number;
    page: number;
    user_id?: string;
    reference?: string;
    type?: BalanceType;
  }): Promise<[BalanceMutation[], number]> {
    const [data, count] = await this.balanceMutationRepository.findAndCount({
      skip: (option.page - 1) * option.limit,
      take: option.limit,
      select: {
        user: {
          id: true,
          name: true,
          balance: true,
        },
      },
      where: {
        reference: option.reference,
        type: option.type,
        user: { id: option.user_id },
      },
      relations: { withdraw: true, reward: true, user: true },
      order: { id: 'DESC' },
    });
    return [data, count];
  }

  // async mutation(
  //   payload: CreateBalanceDto,
  //   auth: User,
  //   queryRunner: QueryRunner,
  // ): Promise<BalanceMutation> {
  //   //lock balance
  //   const user = await queryRunner.manager.findOneOrFail(User, {
  //     where: { id: auth.id },
  //     lock: { mode: 'pessimistic_write' },
  //   });

  //   const before = user.balance;
  //   let after: number;

  //   if (payload.type == BalanceType.CREDIT) {
  //     after = before + payload.amount;
  //   } else {
  //     after = before - payload.amount;
  //   }

  //   const balance = await queryRunner.manager.save(BalanceMutation, {
  //     reference: payload.reference,
  //     type: payload.type,
  //     amount: payload.amount,
  //     before,
  //     after,
  //     description: payload.description,
  //     user: { id: user.id },
  //   });

  //   //unlock balance
  //   Object.assign(user, { balance: after });
  //   await queryRunner.manager.save(user);

  //   return balance;
  // }

  find(user: User): Promise<BalanceMutation[]> {
    return this.balanceMutationRepository.find({
      where: {
        user: { id: user.id },
      },
      relations: {
        withdraw: true,
      },
    });
  }
}
