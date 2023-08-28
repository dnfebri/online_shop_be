import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { DashboardService } from './dashboard.service';

@ApiTags('Dashboard')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  path: '/backoffice/dashboard',
  version: '1',
})
export class DashboardController {
  constructor(private dashboardService: DashboardService) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get('total-sale')
  @HttpCode(HttpStatus.OK)
  async getTotalSale() {
    return this.dashboardService.getTotalSale();
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get('total-complete-order')
  @HttpCode(HttpStatus.OK)
  async getCompleteOrder() {
    return this.dashboardService.getTotalCompleteOrder();
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get('total-pending-order')
  @HttpCode(HttpStatus.OK)
  async getTotalPendingOrder() {
    return this.dashboardService.getTotalPendingOrder();
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get('today-revenue')
  @HttpCode(HttpStatus.OK)
  async getTodayRevenue() {
    return this.dashboardService.getTodayrevenue();
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get('active-customer')
  @HttpCode(HttpStatus.OK)
  async getActiveCustomer() {
    return this.dashboardService.getActiveCustomer();
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get('total-product')
  @HttpCode(HttpStatus.OK)
  async getTotalProduct() {
    return this.dashboardService.getTotalProduct();
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get('active-product')
  @HttpCode(HttpStatus.OK)
  async getActiveProduct() {
    return this.dashboardService.getActiveProduct();
  }
}
