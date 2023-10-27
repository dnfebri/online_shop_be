import { Module } from '@nestjs/common';
import { WithdrawController } from './withdraw.controller';
import { WithdrawService } from './withdraw.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Withdraw } from 'src/entities/withdraw.entity';
import { BalanceModule } from '../balance/balance.module';
import { UsersModule } from '../user/user.module';
import { SocketModule } from 'src/socket/socket.module';
import { DashboardNotification } from 'src/entities/dashboard-notification.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Withdraw, DashboardNotification]),
    BalanceModule,
    UsersModule,
    SocketModule,
  ],
  controllers: [WithdrawController],
  providers: [WithdrawService],
  exports: [WithdrawService],
})
export class WithdrawModule {}
