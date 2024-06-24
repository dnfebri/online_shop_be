import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { BrandService } from 'src/app-backoffice/brand/brand.service';
import { CategoriesService } from 'src/app-backoffice/categories/categories.service';
import { Brand } from 'src/entities/brand.entity';
import { Category } from 'src/entities/category.entity';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';

@ApiTags('Filter Component')
@Controller({
  path: 'filters-component',
  version: '1',
})
@Controller('filters-component')
export class FiltersComponentController {
  constructor(
    private readonly brandService: BrandService,
    private readonly categoriesService: CategoriesService,
  ) {}

  @Get('brands')
  @HttpCode(HttpStatus.OK)
  async getAllBrand(): Promise<OkResponse<Brand[]>> {
    return okTransform(await this.brandService.getAllBrand());
  }

  @Get('category')
  @HttpCode(HttpStatus.OK)
  async getCategory(): Promise<OkResponse<Category[]>> {
    return okTransform(await this.categoriesService.findAll());
  }
}
