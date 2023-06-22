import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { PaymentChannel } from 'src/entities/payment-channel.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PaymentChannel])],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}
