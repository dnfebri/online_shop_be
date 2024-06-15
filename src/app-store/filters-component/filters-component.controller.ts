import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { BrandService } from 'src/app-backoffice/brand/brand.service';
import { Brand } from 'src/entities/brand.entity';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';

@ApiTags('Filter Component')
@Controller({
  path: 'filters-component',
  version: '1',
})
@Controller('filters-component')
export class FiltersComponentController {
  constructor(private readonly brandService: BrandService) {}

  @Get('brands')
  @HttpCode(HttpStatus.OK)
  async getAllBrand(): Promise<OkResponse<Brand[]>> {
    return okTransform(await this.brandService.getAllBrand());
  }
}
