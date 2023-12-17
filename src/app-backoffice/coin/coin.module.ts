import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Coin } from 'src/entities/coin.entity';
import { CoinService } from './coin.service';
import { CoinController } from './coin.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Coin])],
  controllers: [CoinController],
  providers: [CoinService],
  exports: [CoinService],
})
export class CoinModule {}
