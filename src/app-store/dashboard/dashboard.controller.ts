import { Controller, Get, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';

@ApiTags('Dashboard')
@Controller({
  path: 'dashboard',
  version: '1',
})
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('best_sell')
  @ApiQuery({ name: 'limit', required: false })
  async findBestSell(@Query() filter: { limit: string }) {
    const limit = filter.limit ? Number(filter.limit) : 10;
    return await this.dashboardService.findProductBestSelling(limit);
  }
}
