import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Shippings } from './entities/shippings.entity';
import { ShippingsController } from './shippings.controller';
import { ShippingsService } from './shippings.service';

@Module({
  imports: [TypeOrmModule.forFeature([Shippings])],
  controllers: [ShippingsController],
  providers: [ShippingsService],
})
export class ShippingsModule {}
