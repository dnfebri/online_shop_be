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
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { NullableType } from 'src/shared/types/nullable.type';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from 'src/entities/product.entity';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { UpdateProductImgDto } from './dto/update-product-img.dto';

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
    groups: ['admin', 'product'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<Product>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.productService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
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
  ): Promise<Product> {
    data.imgs = files;
    return await this.productService.create(data);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.OK)
  @Put(':id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('imgs'))
  async update(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() data: UpdateProductDto,
    @Param('id') id: number,
  ): Promise<Product> {
    data.imgs = files;
    return await this.productService.update(data, id);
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
  ): Promise<Product> {
    data.img = file;
    return await this.productService.updateImage(id, data);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id') id: number) {
    return await this.productService.remove(id);
  }
}
