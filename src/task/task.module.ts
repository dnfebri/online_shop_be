import { Module } from '@nestjs/common';
import { TasksService } from './task.service';
import { BalanceModule } from 'src/app-store/balance/balance.module';

@Module({
  imports: [BalanceModule],
  providers: [TasksService],
})
export class TasksModule {}
