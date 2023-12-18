import { Injectable } from '@nestjs/common';
import { CoinMutation } from 'src/entities/coin-mutation.entity';
import { User } from 'src/entities/user.entity';
import { QueryRunner } from 'typeorm';

@Injectable()
export class CoinService {
  async mutation(auth: User, queryRunner: QueryRunner, payload: any) {
    const user = await queryRunner.manager.findOneOrFail(User, {
      where: { id: auth.id },
      lock: { mode: 'pessimistic_write' },
    });

    const before = user.coin;
    const after = +before - +payload.amount;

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
}
