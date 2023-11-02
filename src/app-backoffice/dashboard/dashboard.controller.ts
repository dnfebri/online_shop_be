import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Query,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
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
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'condition', required: false })
  @ApiQuery({ name: 'date', required: false })
  async getDashboard(
    @Query('condition') condition: string,
    @Query('date') date?: Date[],
  ) {
    return await this.dashboardService.getDashboard(condition, date);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get('/charts')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'week', required: false })
  async getChart(@Query('week') week: number) {
    return await this.dashboardService.getChartData(week);
  }
}
