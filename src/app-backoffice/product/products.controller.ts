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
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ProductService } from './products.service';
import { ApiBearerAuth, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { NullableType } from 'src/shared/types/nullable.type';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from 'src/entities/product.entity';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { UpdateProductImgDto } from './dto/update-product-img.dto';
import { UpdateProductStatusDto } from './dto/update-product-status.dto';
import { customPagination } from 'src/shared/utils/pagination';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { UpdateProductStockDto } from './dto/update-product-stock.dto';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';

@ApiTags('Products')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/products',
})
export class ProductsController {
  constructor(private productService: ProductService) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get('/all-active-product')
  @HttpCode(HttpStatus.OK)
  async getAllActiveProduct(): Promise<Product[]> {
    return await this.productService.getAllActiveProduct({ is_active: true });
  }

  @SerializeOptions({
    groups: ['admin', 'product'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({ name: 'name', required: false, example: 'Petrol' })
  @ApiQuery({ name: 'brand_id', required: false, example: 1 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('name') name: string,
    @Query('brand_id') brand_id: number,
  ): Promise<PaginationResultType<Product>> {
    if (limit > 50) {
      limit = 50;
    }

    const [data, count] = await this.productService.findManyWithPagination(
      {
        page,
        limit,
      },
      { brand_id, name },
    );
    return customPagination(data, count, { page, limit });
  }

  @SerializeOptions({
    groups: ['admin', 'product'],
  })
  @HttpCode(HttpStatus.OK)
  @Get('/search/:name/:brand_id')
  async searchProductByName(
    @Param('name') name: string,
    @Param('brand_id') brand_id: number,
  ): Promise<NullableType<Product[]>> {
    return await this.productService.searchProduct(name, brand_id);
  }

  @SerializeOptions({
    groups: ['admin', 'product'],
  })
  @HttpCode(HttpStatus.OK)
  @Get(':id')
  async findBy(@Param('id') id: number): Promise<NullableType<Product>> {
    return await this.productService.findOne({ id });
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('imgs'))
  async create(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() data: CreateProductDto,
    @SessionAdmin() admin: Admin,
  ): Promise<Product> {
    data.imgs = files;
    return await this.productService.create(data, admin);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.OK)
  @Put(':id')
  async update(
    @Body() data: UpdateProductDto,
    @Param('id') id: number,
    @SessionAdmin() admin: Admin,
  ): Promise<Product> {
    return await this.productService.update(data, id, admin);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.OK)
  @Put('/status/:id')
  async updateStatus(
    @Param('id') id: number,
    @Body() data: UpdateProductStatusDto,
    @SessionAdmin() admin: Admin,
  ): Promise<Product> {
    return await this.productService.updateStatus(data, id, admin);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.OK)
  @Put('/stock/:id')
  async updateStock(
    @Param('id') id: number,
    @Body() data: UpdateProductStockDto,
    @SessionAdmin() admin: Admin,
  ): Promise<Product> {
    return await this.productService.updateStock(data, id, admin);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.OK)
  @Put(':id/img')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('img'))
  async updateImg(
    @UploadedFile() file: Express.Multer.File,
    @Body() data: UpdateProductImgDto,
    @Param('id') id: number,
    @SessionAdmin() admin: Admin,
  ): Promise<Product> {
    data.img = file;
    return await this.productService.updateImage(id, data, admin);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id') id: number, @SessionAdmin() admin: Admin) {
    return await this.productService.remove(id, admin);
  }
}
