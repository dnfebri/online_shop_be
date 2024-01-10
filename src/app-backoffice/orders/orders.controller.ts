import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Request,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { Order } from 'src/entities/order.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { ApiBearerAuth, ApiBody, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { OrderStatus } from 'src/enums';
import { AdminLogService } from '../admin-log/admin-log.service';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { customPagination } from 'src/shared/utils/pagination';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/orders',
})
@SerializeOptions({ groups: ['admin'] })
export class OrdersController {
  constructor(
    private ordersService: OrdersService,
    private adminLogService: AdminLogService,
  ) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({ name: 'user', required: false })
  @ApiQuery({ name: 'invoice', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'created_at', required: false })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('user') user: string,
    @Query('invoice') invoice: string,
    @Query('status') status: OrderStatus,
    @Query('created_at') created_at: Date[],
  ): Promise<PaginationResultType<Order>> {
    if (limit > 50) {
      limit = 50;
    }

    const [data, count] = await this.ordersService.findManyWithPagination({
      page,
      limit,
      user,
      invoice,
      status,
      created_at,
    });
    return customPagination(data, count, { page, limit });
  }

  @Get('export')
  @HttpCode(HttpStatus.OK)
  async getExportData(): Promise<Order[]> {
    return await this.ordersService.getExportData();
  }

  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'condition', required: false, example: 'today' })
  @ApiQuery({ name: 'date', required: false })
  @Get('/summary')
  async summary(
    @Query('condition') condition: string,
    @Query('date') date?: Date[],
  ) {
    return await this.ordersService.summary(condition, date);
  }

  @HttpCode(HttpStatus.OK)
  @Get(':id')
  async finOne(@Param('id') id: number): Promise<NullableType<Order>> {
    return await this.ordersService.findOne({ id });
  }

  @HttpCode(HttpStatus.OK)
  @ApiBody({
    schema: {
      properties: {
        status: {
          type: 'string',
          example: OrderStatus.PREPARE,
        },
      },
    },
  })
  @Put(':id')
  async updateStatus(
    @Body('status') status: OrderStatus,
    @Param('id') id: number,
    @Request() req: any,
  ): Promise<Order> {
    const order = this.ordersService.findOne({ id });
    await this.adminLogService.createLog({
      name: req.user.name,
      role: req.user.role.name,
      action_type: 'update',
      action: `update -> status -> order -> ${(await order).invoice}`,
      new: { status: status },
      old: { status: (await order).status },
    });
    return await this.ordersService.updateStatus(id, status);
  }

  @HttpCode(HttpStatus.OK)
  @Post(':id/shipper')
  async createShipperOrder(@Param('id') id: number, @Request() req: any) {
    const order = this.ordersService.findOne({ id });
    await this.adminLogService.createLog({
      name: req.user.name,
      role: req.user.role.name,
      action_type: 'create',
      action: `create -> shipper -> order -> ${(await order).invoice}`,
    });
    return await this.ordersService.createShipperOrder(id);
  }

  @HttpCode(HttpStatus.OK)
  @Get(':id/shipper')
  async getShipperOrder(@Param('id') id: number) {
    return await this.ordersService.getShipperOrder(id);
  }
}
