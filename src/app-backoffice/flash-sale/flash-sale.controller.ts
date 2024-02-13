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
  Request,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { CreateFlashSaleDTO } from './create-flash-sale.dto';
import { FlashSale } from 'src/entities/flash-sale.entity';
import { FlashSaleService } from './flash-sale.service';
import { NullableType } from 'src/shared/types/nullable.type';
import { UpdateFlashSaleDTO } from './update-flash-sale.dto';
import { AdminLogService } from '../admin-log/admin-log.service';
import { ProductService } from '../product/products.service';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { customPagination } from 'src/shared/utils/pagination';

@ApiTags('Flash Sale')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  path: '/backoffice/flash-sale',
  version: '1',
})
export class FlashSaleController {
  constructor(
    private flashSaleService: FlashSaleService,
    private adminLogService: AdminLogService,
    private productService: ProductService,
  ) {}
  @Post('/')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() data: CreateFlashSaleDTO,
    @Request() req: any,
  ): Promise<FlashSale> {
    const res = await this.flashSaleService.create(data);
    const product = await this.productService.findOne({ id: data.product_id });
    if (res) {
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'create',
        action: `create -> flash_sale -> ${product.name}`,
      });
    }
    return res;
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<PaginationResultType<FlashSale>> {
    if (limit > 50) {
      limit = 50;
    }

    const [data, count] = await this.flashSaleService.findManyWithPagination({
      page,
      limit,
    });
    return customPagination(data, count, { page, limit });
  }

  @SerializeOptions({
    groups: ['admin', 'flash_sale'],
  })
  @HttpCode(HttpStatus.OK)
  @Get('/search/:name')
  async fillterByName(
    @Param('name') name: string,
  ): Promise<NullableType<FlashSale[]>> {
    return await this.flashSaleService.fillterFlashSaleByName(name);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findBy(@Param('id') id: number): Promise<NullableType<FlashSale>> {
    return await this.flashSaleService.findOne({ id: id });
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: number,
    @Body() payload: UpdateFlashSaleDTO,
    @Request() req: any,
  ): Promise<FlashSale> {
    const res = await this.flashSaleService.update(id, payload);
    const product = await this.productService.findOne({
      id: payload.product_id,
    });
    const flash_sale = await this.flashSaleService.findOne({ id: id });
    if (res) {
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'update',
        action: `update -> flash_sale -> ${product.name}`,
        old: {
          start: flash_sale.start,
          end: flash_sale.end,
          price: flash_sale.price,
          discount_flat: flash_sale.discount_flat,
          discount_percent: flash_sale.discount_percent,
          margin_stock: flash_sale.margin_stock,
          discount_price: flash_sale.discount_price,
          product_id: flash_sale.product.id,
        },
        new: { ...payload },
      });
    }
    return res;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: number, @Request() req: any): Promise<void> {
    const flash_sale = await this.flashSaleService.findOne({ id: id });
    const product = await this.productService.findOne({
      id: flash_sale.product.id,
    });
    await this.adminLogService.createLog({
      name: req.user.name,
      role: req.user.role.name,
      action_type: 'delete',
      action: `delete -> flash_sale -> ${product.name}`,
    });
    return await this.flashSaleService.delete(id);
  }
}
