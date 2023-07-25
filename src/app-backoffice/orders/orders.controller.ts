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
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { Order } from 'src/entities/order.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { ApiBearerAuth, ApiBody, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { OrderStatus } from 'src/enums';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/orders',
})
@SerializeOptions({ groups: ['admin'] })
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({ name: 'user', required: false })
  @ApiQuery({ name: 'invoice', required: false })
  @ApiQuery({ name: 'status', required: false })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('user') user: string,
    @Query('invoice') invoice: string,
    @Query('status') status: OrderStatus,
  ): Promise<InfinityPaginationResultType<Order>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.ordersService.findManyWithPagination({
        page,
        limit,
        user,
        invoice,
        status,
      }),
      { page, limit },
    );
  }

  @HttpCode(HttpStatus.OK)
  @Get('/summary')
  async summary() {
    return await this.ordersService.summary();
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
  ): Promise<Order> {
    return await this.ordersService.updateStatus(id, status);
  }

  @HttpCode(HttpStatus.OK)
  @Post(':id/shipper')
  async createShipperOrder(@Param('id') id: number) {
    return await this.ordersService.createShipperOrder(id);
  }

  @HttpCode(HttpStatus.OK)
  @Get(':id/shipper')
  async getShipperOrder(@Param('id') id: number) {
    return await this.ordersService.getShipperOrder(id);
  }
}
