import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { User } from 'src/entities/user.entity';
import { OrderStatus } from 'src/enums';
import { Order } from 'src/entities/order.entity';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { customPagination } from 'src/shared/utils/pagination';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';
import { NullableType } from 'src/shared/types/nullable.type';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Order')
@Controller({
  path: 'order',
  version: '1',
})
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Get()
  @ApiQuery({ name: 'invoice', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(
    @SessionUser() user: User,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('invoice') invoice?: string,
    @Query('status') status?: OrderStatus,
  ): Promise<PaginationResultType<Order>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    const [data, total] = await this.orderService.findAll(
      { page, limit, invoice, status },
      user,
    );

    return customPagination(data, total, { page, limit });
  }

  @Get(':invoice')
  async findOneBySlug(
    @Param('invoice') invoice: string,
    @SessionUser() user: User,
  ): Promise<OkResponse<NullableType<Order>>> {
    return okTransform(await this.orderService.findOneByInvoice(invoice, user));
  }

  @Get(':id/get-all')
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAllByID(
    @Param('id') id: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<Order>> {
    return infinityPagination(
      await this.orderService.findAllByID(
        {
          page,
          limit,
        },
        id,
      ),
      { page, limit },
    );
  }

  @Get(':invoice/tracking')
  async tracking(
    @Param('invoice') invoice: string,
    @SessionUser() user: User,
  ): Promise<OkResponse<any>> {
    return okTransform(await this.orderService.tracking(invoice, user));
  }

  @Patch(':invoice')
  async updateStatusByUser(
    @SessionUser() user: User,
    @Param('invoice') invoice: string,
    @Body('status') status: OrderStatus,
  ): Promise<OkResponse<NullableType<Order>>> {
    return okTransform(
      await this.orderService.updateStatusByUser(user, invoice, status),
    );
  }
}
