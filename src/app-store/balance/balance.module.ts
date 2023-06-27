import { Module } from '@nestjs/common';
import { BalanceService } from './balance.service';
import { BalanceController } from './balance.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BalanceMutation } from 'src/entities/balance-mutation.entity';

@Module({
  imports: [TypeOrmModule.forFeature([BalanceMutation])],
  providers: [BalanceService],
  controllers: [BalanceController],
  exports: [BalanceService],
})
export class BalanceModule {}
