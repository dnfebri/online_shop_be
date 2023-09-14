import { Module } from '@nestjs/common';
import { TasksService } from './task.service';
import { BalanceModule } from 'src/app-store/balance/balance.module';
import { RewardModule } from 'src/app-backoffice/reward/reward.module';
import { SocketModule } from 'src/socket/socket.module';

@Module({
  imports: [BalanceModule, RewardModule, SocketModule],
  providers: [TasksService],
})
export class TasksModule {}
