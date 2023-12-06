import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { ProductService } from './prodcut.service';
import { Product } from 'src/entities/product.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { FilterProductDto } from './dto/filter-product.dto';
import { customPagination } from 'src/shared/utils/pagination';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';

@ApiTags('Product')
@Controller({
  path: 'products',
  version: '1',
})
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  async findFiltered(
    @Query() filter: FilterProductDto,
  ): Promise<PaginationResultType<Product>> {
    const [data, total] = await this.productService.findFilteredV2(filter);

    const page = filter.page ? Number(filter.page) : 1;
    const limit = filter.limit ? Number(filter.limit) : 10;

    return customPagination(data, total, { page, limit });
  }

  @Get(':slug')
  async findOneBySlug(
    @Param('slug') slug: string,
  ): Promise<OkResponse<NullableType<Product>>> {
    return okTransform(await this.productService.findOneBySlug(slug));
  }
}
