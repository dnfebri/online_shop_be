import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ShippingsController } from './shippings.controller';
import { ShippingsService } from './shippings.service';
import { Expedition } from 'src/entities/expedition.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Expedition])],
  controllers: [ShippingsController],
  providers: [ShippingsService],
})
export class ShippingsModule {}
