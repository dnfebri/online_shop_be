import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Coin } from 'src/entities/coin.entity';
import { CoinService } from './coin.service';
import { CoinController } from './coin.controller';
import { CoinMutation } from 'src/entities/coin-mutation.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Coin, CoinMutation])],
  controllers: [CoinController],
  providers: [CoinService],
  exports: [CoinService],
})
export class CoinModule {}
