import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { PaymentChannels } from 'src/entities/payment_channels.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PaymentChannels])],
  controllers: [PaymentsController],
  providers: [PaymentsService],
})
export class PaymentsModule {}
