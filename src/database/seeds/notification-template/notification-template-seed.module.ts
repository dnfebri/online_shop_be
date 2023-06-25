import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationTemplate } from 'src/entities/notification-template.entity';
import { NotificationTemplateUserSeedService } from './notification-template-user-seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([NotificationTemplate])],
  providers: [NotificationTemplateUserSeedService],
  exports: [NotificationTemplateUserSeedService],
})
export class NotificationTemplateSeedModule {}
