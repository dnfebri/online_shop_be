import { Module } from '@nestjs/common';
import { WithdrawService } from './withdraw.service';
import { WithdrawController } from './withdraw.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Withdraw } from 'src/entities/withdraw.entity';
import { AdminLogModule } from '../admin-log/admin-log.module';

@Module({
  imports: [TypeOrmModule.forFeature([Withdraw]), AdminLogModule],
  providers: [WithdrawService],
  controllers: [WithdrawController],
  exports: [WithdrawService],
})
export class WithdrawModule {}
