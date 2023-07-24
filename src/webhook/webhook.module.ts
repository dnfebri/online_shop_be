import { Module } from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { WebhookController } from './webhook.controller';
import { XenditWebhookStrategy } from 'src/shared/guards/xendit-webhook.guard';
import { OrderPayment } from 'src/entities/order-payment.entity';
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [TypeOrmModule.forFeature([OrderPayment])],
  controllers: [WebhookController],
  providers: [WebhookService, XenditWebhookStrategy],
})
export class WebhookModule {}
