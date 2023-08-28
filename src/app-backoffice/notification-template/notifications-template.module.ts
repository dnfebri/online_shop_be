import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationTemplate } from 'src/entities/notification-template.entity';
import { NotificationTemplateController } from './notifications-template.controller';
import { NotificationTemplateService } from './notification-template.service';
import { AdminLogModule } from '../admin-log/admin-log.module';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([NotificationTemplate]), AdminLogModule],
  controllers: [NotificationTemplateController],
  providers: [NotificationTemplateService],
  exports: [NotificationTemplateService],
})
export class NotificationTemplateModule {}
