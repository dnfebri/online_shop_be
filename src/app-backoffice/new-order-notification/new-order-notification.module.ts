import { Module } from '@nestjs/common';
import { NewOrderNotificationController } from './new-order-notification.controller';
import { NewOrderNotificationService } from './new-order-notification.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NewOrderNotification } from 'src/entities/new-order-notification.entity';

@Module({
  imports: [TypeOrmModule.forFeature([NewOrderNotification])],
  controllers: [NewOrderNotificationController],
  providers: [NewOrderNotificationService],
  exports: [NewOrderNotificationService],
})
export class NewOrderNotificationModule {}
