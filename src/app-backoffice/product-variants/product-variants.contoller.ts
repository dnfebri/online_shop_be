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
import { AdminLogService } from '../admin-log/admin-log.service';

@ApiTags('Product Variants')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/products/:product_id/variants',
})
export class ProductVariantsController {
  constructor(
    private productVariantService: ProductVariantsService,
    private adminLogService: AdminLogService,
  ) {}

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
    @Request() req: any,
  ): Promise<ProductVariant> {
    data.product_id = product_id;
    data.img = file;
    const res = await this.productVariantService.create(data);
    if (res)
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'create',
        action: `create -> product variant -> ${data.name}`,
      });
    return res;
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
    @Request() req: any,
  ): Promise<ProductVariant> {
    data.img = file;
    data.product_id = product_id;
    const variant = this.productVariantService.findOne({ id });
    const res = await this.productVariantService.update(data, id);
    if (res)
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'update',
        action: `update -> product variant -> ${data.name}`,
        old: {
          sku: (await variant).sku,
          name: (await variant).name,
          img: (await variant).img,
          stock: (await variant).stock,
          price: (await variant).price,
          weight: (await variant).weight,
          height: (await variant).height,
          length: (await variant).length,
          width: (await variant).width,
          reward: (await variant).reward,
        },
        new: {
          ...data,
          img: data.img ? file.originalname : 'tidak merubah foto',
        },
      });
    return res;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('product_id') product_id: number,
    @Param('id') id: number,
    @Request() req: any,
  ): Promise<void> {
    const variant = this.productVariantService.findOne({ id });
    await this.adminLogService.createLog({
      name: req.user.name,
      role: req.user.role.name,
      action_type: 'delete',
      action: `delete -> product variant -> ${(await variant).name}`,
    });
    return await this.productVariantService.remove(id);
  }
}
