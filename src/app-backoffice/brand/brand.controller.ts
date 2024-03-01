import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { BrandService } from './brand.service';
import { Brand } from 'src/entities/brand.entity';
import { UpdateRewardByCategoryDto } from './dto/update-reward.dto';
import { CreateBrandDto } from './dto/create-brand.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';

@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@ApiTags('Brand')
@Controller({
  path: 'backoffice/brand',
  version: '1',
})
export class BrandController {
  constructor(private brandService: BrandService) {}
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createBrand(
    @Body() payload: CreateBrandDto,
    @SessionAdmin() session: Admin,
  ): Promise<Brand> {
    return await this.brandService.create(payload, session);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAll(): Promise<Brand[]> {
    return await this.brandService.getAllBrand();
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number): Promise<NullableType<Brand>> {
    return await this.brandService.findOne({ id: id });
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async updateBrand(
    @Param('id') id: number,
    @SessionAdmin() session: Admin,
    @Body() payload: UpdateBrandDto,
  ): Promise<Brand> {
    return await this.brandService.update(id, payload, session);
  }

  // @Get('/reward-brand/:brand_id')
  // @HttpCode(HttpStatus.OK)
  // async getAllReward(@Param('brand_id') brand_id: number) {
  //   return await this.brandService.getRewardByBrand(brand_id);
  // }

  @HttpCode(HttpStatus.OK)
  @Put('/reward/:brand_id')
  async updateRewardByCategory(
    @Param('brand_id') id: number,
    @Body() data: UpdateRewardByCategoryDto,
    @SessionAdmin() admin: Admin,
  ) {
    return await this.brandService.updateReward(id, data, admin);
  }

  @HttpCode(HttpStatus.OK)
  @Delete(':id')
  async deleteBrand(
    @Param('id') id: number,
    @SessionAdmin() admin: Admin,
  ): Promise<void> {
    await this.brandService.deleteBrand(id, admin);
  }
}
