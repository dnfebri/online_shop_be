import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiTags } from '@nestjs/swagger';
import { DashboardNotificationService } from './dashboard-notification.service';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';

@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@ApiTags('Dashboard Notification')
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
    return await this.dashboardNotification.getAllDashboardNotification();
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get('/count')
  @HttpCode(HttpStatus.OK)
  async getNotificationCount(): Promise<number> {
    return await this.dashboardNotification.getNotificationCount();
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

  @Put('/read-all')
  @HttpCode(HttpStatus.OK)
  async readAllNotification() {
    return await this.dashboardNotification.readAllNotification();
  }

  @Put('/read-one/:id')
  @HttpCode(HttpStatus.OK)
  async readOneNotification(@Param('id') id: number) {
    return await this.dashboardNotification.readOneNotification(id);
  }
}
