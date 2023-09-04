import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Put,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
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
    console.log('first');
    return await this.dashboardNotification.getAllDashboardNotification();
  }

  @Put('/read')
  @HttpCode(HttpStatus.OK)
  @ApiBody({
    schema: {
      properties: {
        status: { type: 'string', example: 'new' },
        type: { type: 'string', example: 'order' },
      },
    },
  })
  async readNotification(
    @Body('status') status: string,
    @Body('type') type: string,
  ) {
    return await this.dashboardNotification.readNotification(status, type);
  }
}
