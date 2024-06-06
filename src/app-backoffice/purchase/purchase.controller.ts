import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { PurchaseService } from './purchase.service';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { Product } from 'src/entities/product.entity';
import { CreatePurchaseDto } from './dto/create-purchase.dto';
import { OrderStatus } from 'src/enums';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { Order } from 'src/entities/order.entity';
import { OrdersService } from '../orders/orders.service';
import { customPagination } from 'src/shared/utils/pagination';

@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@ApiTags('Purchase')
@Controller({
  version: '1',
  path: '/backoffice/purchase',
})
export class PurchaseController {
  constructor(
    private readonly purchaseService: PurchaseService,
    private ordersService: OrdersService,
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
    @Query('invoice') invoice: string,
    @Query('status') status: OrderStatus,
    @Query('created_at') created_at: Date[],
  ): Promise<PaginationResultType<Order>> {
    if (limit > 50) {
      limit = 50;
    }

    const [data, count] =
      await this.ordersService.findManyWithPaginationPurchaseOrder({
        page,
        limit,
        invoice,
        status,
        created_at,
      });
    return customPagination(data, count, { page, limit });
  }

  @Get('create-order')
  async makeOrderRequest(): Promise<OkResponse<object>> {
    return okTransform(await this.purchaseService.makeOrderRequest());
  }

  @Get('get-products')
  async getProducts(): Promise<OkResponse<Product[]>> {
    return okTransform(await this.purchaseService.getAllProduct());
  }

  @Post('create-order')
  async createOrder(
    @Body() payload: CreatePurchaseDto,
  ): Promise<OkResponse<object>> {
    return okTransform(await this.purchaseService.createOrder(payload));
  }
}
