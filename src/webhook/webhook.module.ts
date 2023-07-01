import { Module } from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { WebhookController } from './webhook.controller';
import { OrderModule } from 'src/app-store/order/order.module';
import { XenditWebhookStrategy } from 'src/shared/guards/xendit-webhook.guard';

@Module({
  imports: [OrderModule],
  controllers: [WebhookController],
  providers: [WebhookService, XenditWebhookStrategy],
})
export class WebhookModule {}
