import { Module } from '@nestjs/common';
import { DashboardNotificationController } from './dashboard-notification.controller';
import { DashboardNotificationService } from './dashboard-notification.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardNotification } from 'src/entities/dashboard-notification.entity';

@Module({
  imports: [TypeOrmModule.forFeature([DashboardNotification])],
  controllers: [DashboardNotificationController],
  providers: [DashboardNotificationService],
  exports: [DashboardNotificationService],
})
export class DashboardNotificationModule {}
