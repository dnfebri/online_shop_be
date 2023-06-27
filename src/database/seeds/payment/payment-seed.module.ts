import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentSeedService } from './payment-seed.service';
import { Payment } from 'src/entities/payment.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Payment])],
  providers: [PaymentSeedService],
  exports: [PaymentSeedService],
})
export class PaymentSeedModule {}
