import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { Order } from 'src/entities/order.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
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
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @SerializeOptions({
    groups: ['admin'],
  })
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

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.OK)
  @Get(':id')
  async finOne(@Param('id') id: string): Promise<NullableType<Order>> {
    return await this.ordersService.findOne({ id });
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'status', required: true, example: OrderStatus.PREPARE })
  @Patch(':id')
  async update(
    @Body('status') status: OrderStatus,
    @Param('id') id: string,
  ): Promise<Order> {
    return await this.ordersService.update(status, id);
  }
}
