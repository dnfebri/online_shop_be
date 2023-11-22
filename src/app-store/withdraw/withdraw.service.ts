import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Withdraw } from 'src/entities/withdraw.entity';
import { DataSource, Repository } from 'typeorm';
import { User } from 'src/entities/user.entity';
import {
  BalanceName,
  BalanceType,
  WithdrawStatus,
  WithdrawType,
} from 'src/enums';
import { NullableType } from 'src/shared/types/nullable.type';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { CreateWithdrawDto } from './dto/create-withdraw.dto';
import { UsersService } from '../user/users.service';
import { compare } from 'bcrypt';
import { BalanceService } from '../balance/balance.service';
import { SocketService } from 'src/socket/socket.service';
import { DashboardNotification } from 'src/entities/dashboard-notification.entity';

@Injectable()
export class WithdrawService {
  constructor(
    @InjectRepository(Withdraw)
    private withdrawRepository: Repository<Withdraw>,
    private userService: UsersService,
    private balanceService: BalanceService,
    private datasource: DataSource,
    private readonly notificationGateway: SocketService,
  ) {}

  findOne(fields: EntityCondition<Withdraw>): Promise<NullableType<Withdraw>> {
    return this.withdrawRepository.findOne({
      where: fields,
    });
  }

  async create(payload: CreateWithdrawDto, auth: User): Promise<Withdraw> {
    const user = await this.userService.findOne({ id: auth.id });

    if (!user) throw new BadRequestException('Invalid user');

    const isValidPassword = await compare(payload.password, user.password);
    if (!isValidPassword) throw new BadRequestException('Invalid password');

    const count: number = await this.withdrawRepository.count();
    const reference = `#WD-${auth.id.split('-')[1].toUpperCase()}-${count + 1}`;

    const referenceTopup = `#TUP-${auth.id.split('-')[1].toUpperCase()}-${
      count + 1
    }`;

    const queryRunner = this.datasource.createQueryRunner();

    try {
      await queryRunner.connect();

      await queryRunner.startTransaction();

      //create balance mutation
      const balance = await this.balanceService.mutation(
        {
          reference,
          type: BalanceType.DEBIT,
          name: BalanceName.COMITION_BALANCE,
          amount: payload.amount,
          description: 'Penarikan Komisi',
        },
        user,
        queryRunner,
      );

      //create topup mutation
      if (payload.type === WithdrawType.WALLET) {
        await this.balanceService.mutation(
          {
            reference: referenceTopup,
            type: BalanceType.CREDIT,
            name: BalanceName.ORDER_BALANCE,
            amount: payload.amount,
            description: 'Top Up Saldo Belanja',
          },
          user,
          queryRunner,
        );
      }

      //create withdraw
      const wihtdraw = await queryRunner.manager.save(
        queryRunner.manager.create(Withdraw, {
          type: payload.type,
          status:
            payload.type === WithdrawType.WALLET
              ? WithdrawStatus.COMPLETED
              : WithdrawStatus.PENDING,
          amount: payload.amount,
          balance_mutation: { id: balance.id },
          user: { id: user.id },
        }),
      );

      if (payload.type === WithdrawType.WALLET) {
        await queryRunner.commitTransaction();
        return wihtdraw;
      }

      // create notification
      const newRecord = await queryRunner.manager.save(
        queryRunner.manager.create(DashboardNotification, {
          is_read: false,
          type: 'withdraw',
          status: 'new',
          withdraw: wihtdraw,
        }),
      );

      this.notificationGateway.server.emit('WithdrawNotification', {
        notification: 'New Withdraw',
        content: { id: newRecord.withdraw.id, reference: reference },
      });

      await queryRunner.commitTransaction();

      return wihtdraw;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.log(error);

      if (error.code == 'ER_WARN_DATA_OUT_OF_RANGE')
        throw new BadRequestException('insufficient balance');

      throw new InternalServerErrorException('withdraw transaction error');
    } finally {
      await queryRunner.release();
    }
  }
}
