import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Withdraw } from 'src/entities/withdraw.entity';
import { Repository } from 'typeorm';
import { User } from 'src/entities/user.entity';
import { BalanceType, UserStatus, WithdrawStatus } from 'src/enums';
import { BalanceService } from '../balance/balance.service';
import { NullableType } from 'src/shared/types/nullable.type';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { CreateWithdrawDto } from './dto/create-withdraw.dto';
import { UsersService } from '../user/users.service';
import { compare } from 'bcrypt';

@Injectable()
export class WithdrawService {
  constructor(
    @InjectRepository(Withdraw)
    private withdrawRepository: Repository<Withdraw>,
    private balanceService: BalanceService,
    private userService: UsersService,
  ) {}

  async create(payload: CreateWithdrawDto, auth: User): Promise<Withdraw> {
    const user = await this.userService.findOne({
      id: auth.id,
      status: UserStatus.ACTIVE,
    });

    if (!user) throw new BadRequestException('User not found/ineligible');

    const isValidPassword = await compare(payload.password, user.password);
    if (!isValidPassword) throw new BadRequestException('Invalid password');

    const count: number = await this.withdrawRepository.count();
    const reference = `#WD-${user.id.split('-')[1].toUpperCase()}-${count + 1}`;

    const balance = await this.balanceService.create(
      {
        reference,
        type: BalanceType.DEBIT,
        amount: payload.amount,
        description: 'Penarikan saldo',
      },
      user,
    );

    return await this.withdrawRepository.save(
      this.withdrawRepository.create({
        status: WithdrawStatus.PENDING,
        amount: balance.amount,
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
