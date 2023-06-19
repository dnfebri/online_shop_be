import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationTemplate } from 'src/entities/notifications-template.entity';
import { NotificationTemplateController } from './notifications-template.controller';
import { NotificationTemplateService } from './notification-template.service';

@Module({
  imports: [TypeOrmModule.forFeature([NotificationTemplate])],
  controllers: [NotificationTemplateController],
  providers: [NotificationTemplateService],
})
export class NotificationTemplateModule {}
