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
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';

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
    @SessionAdmin() admin: Admin,
  ): Promise<FlashSale> {
    return await this.flashSaleService.create(data, admin);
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
    @SessionAdmin() admin: Admin,
  ): Promise<FlashSale> {
    return await this.flashSaleService.update(id, payload, admin);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('id') id: number,
    @Request() req: any,
    @SessionAdmin() admin: Admin,
  ): Promise<void> {
    return await this.flashSaleService.delete(id, admin);
  }
}
