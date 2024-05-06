import {
  Controller,
  UseGuards,
  Get,
  Post,
  Param,
  SerializeOptions,
  HttpCode,
  HttpStatus,
  UploadedFiles,
  Body,
  Query,
  DefaultValuePipe,
  ParseIntPipe,
  UseInterceptors,
  Delete,
  Put,
} from '@nestjs/common';
import { ProductBundlingService } from './product-bundling.service';
import { ApiBearerAuth, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { CreateProductBundlingDto } from './dto/create-product-bundling.dto';
import { Product } from 'src/entities/product.entity';
import { customPagination } from 'src/shared/utils/pagination';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { FilesInterceptor } from '@nestjs/platform-express';
import { NullableType } from 'src/shared/types/nullable.type';
import { IsNull, Not } from 'typeorm';
import { Category } from 'src/entities/category.entity';
import { Brand } from 'src/entities/brand.entity';
import { UpdateProductBundlingDto } from './dto/update-bundling.dto';
import { CreateStockProductBundlingDto } from './dto/create-stock-bundling.dto';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';
// import { UpdateProductBundlingDto } from './dto/update-bundling.dto';

@ApiTags('Products Bundling')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/products-bundling',
})
@Controller('product-bundling')
export class ProductBundlingController {
  constructor(private productBundlingService: ProductBundlingService) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({ name: 'name', required: false, example: 'petrol' })
  @ApiQuery({ name: 'brand_id', required: false, example: 1 })
  async getAllBundling(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('name') name: string,
    @Query('brand_id') brand_id: number,
  ): Promise<PaginationResultType<Product>> {
    if (limit > 50) {
      limit = 50;
    }
    const [data, count] = await this.productBundlingService.getAllBundling(
      {
        page,
        limit,
      },
      { name, brand_id },
    );
    return customPagination(data, count, { page, limit });
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get('get-other')
  @HttpCode(HttpStatus.OK)
  async getAllActiveProduct(): Promise<{
    product: Product[];
    categories: Category[];
    brand: Brand[];
  }> {
    return await this.productBundlingService.getAllProductForBundling();
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('imgs'))
  async crete(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() data: CreateProductBundlingDto,
    @SessionAdmin() admin: Admin,
  ): Promise<Product> {
    data.imgs = files;
    if (!data.is_active) {
      Object.assign(data, {
        is_active: true,
      });
    }
    const result = await this.productBundlingService.createProductBundling(
      data,
      admin,
    );

    return result;
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.OK)
  @Get(':id')
  async findId(@Param('id') id: number): Promise<NullableType<Product>> {
    return await this.productBundlingService.findById({
      id,
      bundling: Not(IsNull()),
    });
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.OK)
  @Put(':id')
  async update(
    @Body() data: UpdateProductBundlingDto,
    @Param('id') id: number,
    @SessionAdmin() admin: Admin,
  ): Promise<Product> {
    const result = await this.productBundlingService.updateWithoutStock(
      data,
      id,
      admin,
    );
    return result;
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.OK)
  @Put('stock/:id')
  async updateStock(
    @Body() data: CreateStockProductBundlingDto,
    @Param('id') id: number,
    @SessionAdmin() admin: Admin,
  ): Promise<OkResponse<number>> {
    const result = await this.productBundlingService.updateStock(
      id,
      data.stock,
      admin,
    );
    return okTransform(result);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id') id: number, @SessionAdmin() admin: Admin) {
    return await this.productBundlingService.remove(id, admin);
  }
}
