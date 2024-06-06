import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { PurchaseService } from './purchase.service';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { Product } from 'src/entities/product.entity';
import { CreatePurchaseDto } from './dto/create-purchase.dto';

@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@ApiTags('Purchase')
@Controller({
  version: '1',
  path: '/backoffice/purchase',
})
export class PurchaseController {
  constructor(private readonly purchaseService: PurchaseService) {}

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
