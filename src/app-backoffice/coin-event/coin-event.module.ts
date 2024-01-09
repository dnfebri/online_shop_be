import { Module } from '@nestjs/common';
import { CoinEventController } from './coin-event.controller';
import { CoinEventService } from './coin-event.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CoinEvent } from 'src/entities/coin-event.entity';
import { CoinSettingsModule } from '../coin-settings/coin-settings.module';

@Module({
  imports: [TypeOrmModule.forFeature([CoinEvent]), CoinSettingsModule],
  controllers: [CoinEventController],
  providers: [CoinEventService],
  exports: [CoinEventService],
})
export class CoinEventModule {}
