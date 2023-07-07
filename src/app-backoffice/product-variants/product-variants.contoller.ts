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
  UseGuards,
} from '@nestjs/common';
import { ProductVariantsService } from './product-variants.service';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { UpdateProductVariantDto } from './dto/update-product-variants.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { CreateProductVariantDto } from './dto/create-product-variants.dto';
import { ProductVariant } from 'src/entities/product-variant.entity';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';

@ApiTags('Product Variants')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/products/variants',
})
export class ProductVariantsController {
  constructor(private pVariantService: ProductVariantsService) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @Post()
  @HttpCode(HttpStatus.OK)
  async create(
    @Body() createPVariantDto: CreateProductVariantDto,
  ): Promise<ProductVariant> {
    return await this.pVariantService.create(createPVariantDto);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<ProductVariant>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.pVariantService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findBy(@Param('id') id: number): Promise<NullableType<ProductVariant>> {
    return await this.pVariantService.findById({ id: id });
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Body() updatePVariantDto: UpdateProductVariantDto,
    @Param('id') id: number,
  ): Promise<ProductVariant> {
    return await this.pVariantService.update(updatePVariantDto, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: number): Promise<void> {
    return await this.pVariantService.softDelete(id);
  }
}
