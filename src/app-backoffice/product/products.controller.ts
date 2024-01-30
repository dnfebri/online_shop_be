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
import { AdminLogService } from '../admin-log/admin-log.service';
import { UpdateProductStatusDto } from './dto/update-product-status.dto';
import { customPagination } from 'src/shared/utils/pagination';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { UpdateProductStockDto } from './dto/update-product-stock.dto';

@ApiTags('Products')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/products',
})
export class ProductsController {
  constructor(
    private productService: ProductService,
    private adminLogService: AdminLogService,
  ) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get('/all-active-product')
  @HttpCode(HttpStatus.OK)
  async getAllActiveProduct(): Promise<Product[]> {
    return await this.productService.getAllActiveProduct();
  }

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
  ): Promise<PaginationResultType<Product>> {
    if (limit > 50) {
      limit = 50;
    }

    const [data, count] = await this.productService.findManyWithPagination({
      page,
      limit,
    });
    return customPagination(data, count, { page, limit });
  }

  @SerializeOptions({
    groups: ['admin', 'product'],
  })
  @HttpCode(HttpStatus.OK)
  @Get('/search/:name')
  async searchProductByName(
    @Param('name') name: string,
  ): Promise<NullableType<Product[]>> {
    return await this.productService.searchProduct(name);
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
    @Request() req: any,
  ): Promise<Product> {
    data.imgs = files;
    const res = await this.productService.create(data);
    if (res) {
      await this.adminLogService.createLog({
        name: req.user.name,
        action_type: 'create',
        role: req.user.role.name,
        action: `create -> product -> ${data.name}`,
      });
    }
    return res;
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.OK)
  @Put(':id')
  async update(
    @Body() data: UpdateProductDto,
    @Param('id') id: number,
    @Request() req: any,
  ): Promise<Product> {
    const product: any = this.productService.findOne({ id });
    const res = await this.productService.update(data, id);
    if (res) {
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'update',
        action: `update -> product -> ${data.name}`,
        new: data,
        old: {
          sku: (await product).sku,
          name: (await product).name,
          price: (await product).price,
          stock: (await product).stock,
          width: (await product).width,
          height: (await product).height,
          length: (await product).length,
          // reward: [
          //   (await product).reward.lvl1,
          //   (await product).reward.lvl2,
          //   (await product).reward.lvl3,
          //   (await product).reward.lvl4,
          //   (await product).reward.lvl5,
          // ],
          reward:
            product.reward && Object.values(product.reward).map((data) => data),
          weight: (await product).weight,
          is_active: (await product).is_active,
          category_id: (await product).category.id,
          description: (await product).description,
          sub_category_id: (await product).sub_category.id,
          sub_sub_category_id: (await product).sub_sub_category.id,
        },
      });
    }
    return res;
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.OK)
  @Put('/status/:id')
  async updateStatus(
    @Param('id') id: number,
    @Body() data: UpdateProductStatusDto,
    @Request() req: any,
  ): Promise<Product> {
    const product: any = await this.productService.findOne({ id });
    const res = await this.productService.updateStatus(data, id);
    if (res) {
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'update',
        action: `update -> product status -> ${product.name}`,
        new: { is_active: data.is_active },
        old: {
          is_active: product.is_active,
        },
      });
    }
    return res;
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.OK)
  @Put('/stock/:id')
  async updateStock(
    @Param('id') id: number,
    @Body() data: UpdateProductStockDto,
    @Request() req: any,
  ): Promise<Product> {
    const res = await this.productService.updateStock(data, id);
    if (res) {
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'update',
        action: `update -> product status -> ${res.name}`,
        new: { stock: res.stock },
        old: {
          stock: res.stock - data.stock,
        },
      });
    }
    return res;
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
    @Request() req: any,
  ): Promise<Product> {
    data.img = file;
    const product = this.productService.findOne({ id });
    const res = await this.productService.updateImage(id, data);
    if (res) {
      await this.adminLogService.createLog({
        name: req.user.name,
        action_type: 'update',
        role: req.user.role.name,
        action: `update -> image -> product -> ${(await product).name}`,
      });
    }
    return res;
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id') id: number, @Request() req: any) {
    const product = this.productService.findOne({ id });
    await this.adminLogService.createLog({
      name: req.user.name,
      role: req.user.role.name,
      action_type: 'delete',
      action: `delete -> product -> ${(await product).name}`,
    });
    return await this.productService.remove(id);
  }
}
