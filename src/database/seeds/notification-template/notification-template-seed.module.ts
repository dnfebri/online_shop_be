import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificationTemplateSeedService } from './notification-template-seed.service';
import { NotificationTemplate } from 'src/entities/notification-template.entity';

@Module({
  imports: [TypeOrmModule.forFeature([NotificationTemplate])],
  providers: [NotificationTemplateSeedService],
  exports: [NotificationTemplateSeedService],
})
export class NotificationTemplateSeedModule {}
