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
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ProductVariantsService } from './product-variants.service';
import { ApiBearerAuth, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { UpdateProductVariantDto } from './dto/update-product-variants.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { CreateProductVariantDto } from './dto/create-product-variants.dto';
import { ProductVariant } from 'src/entities/product-variant.entity';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('Product Variants')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/products/:product_id/variants',
})
export class ProductVariantsController {
  constructor(private productVariantService: ProductVariantsService) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @Post('')
  @HttpCode(HttpStatus.OK)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('img'))
  async create(
    @Param('product_id') product_id: number,
    @UploadedFile() file: Express.Multer.File,
    @Body() data: CreateProductVariantDto,
  ): Promise<ProductVariant> {
    data.product_id = product_id;
    data.img = file;
    return await this.productVariantService.create(data);
  }

  @SerializeOptions({
    groups: ['admin', 'product-variant'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Param('product_id') product_id: number,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<ProductVariant>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.productVariantService.findManyWithPagination(product_id, {
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @SerializeOptions({
    groups: ['admin', 'product-variant'],
  })
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findBy(
    @Param('product_id') product_id: number,
    @Param('id') id: number,
  ): Promise<NullableType<ProductVariant>> {
    return await this.productVariantService.findById({
      id,
      product: {
        id: product_id,
      },
    });
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('img'))
  async update(
    @Param('product_id') product_id: number,
    @UploadedFile() file: Express.Multer.File,
    @Body() data: UpdateProductVariantDto,
    @Param('id') id: number,
  ): Promise<ProductVariant> {
    data.img = file;
    data.product_id = product_id;
    return await this.productVariantService.update(data, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('product_id') product_id: number,
    @Param('id') id: number,
  ): Promise<void> {
    return await this.productVariantService.remove(id);
  }
}
