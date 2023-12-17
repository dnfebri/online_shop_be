import { Module } from '@nestjs/common';
import { CoinEventController } from './coin-event.controller';
import { CoinEventService } from './coin-event.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoinEvent } from 'src/entities/coin-event.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CoinEvent])],
  controllers: [CoinEventController],
  providers: [CoinEventService],
})
export class CoinEventModule {}
