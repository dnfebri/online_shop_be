import {
  Body,
  Controller,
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
  async createBrand(@Body() payload: CreateBrandDto): Promise<Brand> {
    return await this.brandService.create(payload);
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
    payload: UpdateBrandDto,
  ): Promise<Brand> {
    return await this.brandService.update(id, payload);
  }

  @Get('/reward-brand/:brand_id')
  @HttpCode(HttpStatus.OK)
  async getAllReward(@Param('brand_id') brand_id: number) {
    return await this.brandService.getRewardByBrand(brand_id);
  }

  @HttpCode(HttpStatus.OK)
  @Put('/reward/:brand_id')
  async updateRewardByCategory(
    @Param('brand_id') id: number,
    @Body() data: UpdateRewardByCategoryDto,
    // @Request() req: any,
  ) {
    const res = await this.brandService.updateReward(id, data);
    // if (res) {
    //   await this.adminLogService.createLog({
    //     name: req.user.name,
    //     role: req.user.role.name,
    //     action_type: 'update',
    //     action: `update -> product reward by category -> ${id}`,
    //     // new: { is_active: data.is_active },
    //     // old: {
    //     //   is_active: product.is_active,
    //     // },
    //   });
    // }
    return res;
  }
}
