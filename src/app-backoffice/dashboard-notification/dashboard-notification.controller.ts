import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { DashboardNotificationService } from './dashboard-notification.service';

@ApiTags('Dashboard Notification')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  path: '/backoffice/dashboard-notification',
  version: '1',
})
export class DashboardNotificationController {
  constructor(private dashboardNotification: DashboardNotificationService) {}
  @SerializeOptions({
    groups: ['admin'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  async getNewOrderNotification() {
    return await this.dashboardNotification.getNewOrderNotification();
  }

  @Put('/read/:id')
  @HttpCode(HttpStatus.OK)
  async readNotification(@Param('id') id: number) {
    return await this.dashboardNotification.readNotification(id);
  }
}
