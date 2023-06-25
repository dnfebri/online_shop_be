import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Withdraw } from 'src/entities/withdraw.entity';
import { Repository } from 'typeorm';
import { User } from 'src/entities/user.entity';
import { BalanceType, WithdrawStatus } from 'src/enums';
import { BalanceService } from '../balance/balance.service';
import { NullableType } from 'src/shared/types/nullable.type';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { CreateWithdrawDto } from './dto/create-withdraw.dto';
import { compare } from 'bcryptjs';

@Injectable()
export class WithdrawService {
  constructor(
    @InjectRepository(Withdraw)
    private withdrawRepository: Repository<Withdraw>,
    private balanceService: BalanceService,
  ) {}

  async create(payload: CreateWithdrawDto, user: User): Promise<Withdraw> {
    const isValidPassword = await compare(
      payload.password,
      '$2a$10$4diIlTK.e.5IFf/C78yFbeQtBnGF0QTmrlA6SrShnnUnUU3VjQWmO',
    );

    if (!isValidPassword) throw new BadRequestException('Invalid password');

    const count: number = await this.withdrawRepository.count();
    const reference = `#WD-${user.id.split('-')[1].toUpperCase()}-${count + 1}`;

    const balance = await this.balanceService.create(
      reference,
      BalanceType.DEBIT,
      payload.amount,
      user,
      'Penarikan saldo',
    );

    return await this.withdrawRepository.save(
      this.withdrawRepository.create({
        status: WithdrawStatus.PENDING,
        balance_mutation: { id: balance.id },
        user: { id: user.id },
      }),
    );
  }

  findOne(fields: EntityCondition<Withdraw>): Promise<NullableType<Withdraw>> {
    return this.withdrawRepository.findOne({
      where: fields,
    });
  }
}
