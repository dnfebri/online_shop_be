import { Module } from '@nestjs/common';
import { AddressSeedService } from './address-seed.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Address } from 'src/entities/address.entity';
import { User } from 'src/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Address, User])],
  providers: [AddressSeedService],
  exports: [AddressSeedService],
})
export class AddressSeedModule {}
