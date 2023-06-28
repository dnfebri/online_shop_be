import { Module } from '@nestjs/common';
import { ExpeditionService } from './expedition.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Expedition } from 'src/entities/expedition.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Expedition])],
  providers: [ExpeditionService],
  exports: [ExpeditionService],
})
export class ExpeditionModule {}
