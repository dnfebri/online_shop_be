import { Module } from '@nestjs/common';
import { CoinReedemsController } from './coin-reedems.controller';
import { CoinReedemsService } from './coin-reedems.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoinReedems } from 'src/entities/coin-reedem.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CoinReedems])],
  controllers: [CoinReedemsController],
  providers: [CoinReedemsService],
})
export class CoinReedemsModule {}
