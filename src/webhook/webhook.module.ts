import { Module } from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { WebhookController } from './webhook.controller';
import { XenditWebhookStrategy } from 'src/shared/guards/xendit-webhook.guard';
import { OrderPayment } from 'src/entities/order-payment.entity';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SocketModule } from 'src/socket/socket.module';

@Module({
  imports: [TypeOrmModule.forFeature([OrderPayment]), SocketModule],
  controllers: [WebhookController],
  providers: [WebhookService, XenditWebhookStrategy],
})
export class WebhookModule {}
