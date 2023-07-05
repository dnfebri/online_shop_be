import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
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
import { UpdateOrderDto } from './dto/update-orders.dot';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { CreateOrderDto } from './dto/create-orders.dto';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';

@ApiTags('Orders')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/orders',
})
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(@Body() data: CreateOrderDto): Promise<Order> {
    return await this.ordersService.create(data);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<Order>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.ordersService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.OK)
  @Get(':id')
  async finOne(@Param('id') id: string): Promise<NullableType<Order>> {
    return await this.ordersService.findById({ id });
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.OK)
  @Put(':id')
  async update(
    @Body() data: UpdateOrderDto,
    @Param('id') id: string,
  ): Promise<Order> {
    return await this.ordersService.update(data, id);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id') id: number): Promise<void> {
    return await this.ordersService.softDelete(id);
  }
}
