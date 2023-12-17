import { Module } from '@nestjs/common';
import { CoinReedemService } from './coin-reedem.service';
import { CoinReedemController } from './coin-reedem.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoinReedems } from 'src/entities/coin-reedem.entity';
import { CoinModule } from '../coin/coin.module';

@Module({
  imports: [TypeOrmModule.forFeature([CoinReedems]), CoinModule],
  providers: [CoinReedemService],
  controllers: [CoinReedemController],
})
export class CoinReedemModule {}
