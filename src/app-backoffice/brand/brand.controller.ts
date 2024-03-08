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
  Query,
  SerializeOptions,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { BrandService } from './brand.service';
import { Brand } from 'src/entities/brand.entity';
import { CreateBrandDto } from './dto/create-brand.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';
import { FileInterceptor } from '@nestjs/platform-express';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { customPagination } from 'src/shared/utils/pagination';
import { UpdateRewardByBrandDto } from './dto/update-reward.dto';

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
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('img'))
  async createBrand(
    @UploadedFile() file: Express.Multer.File,
    @Body() payload: CreateBrandDto,
    @SessionAdmin() session: Admin,
  ): Promise<Brand> {
    payload.img = file;
    return await this.brandService.create(payload, session);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async coinMutation(
    @Query('page') page: number,
    @Query('limit') limit: number,
  ): Promise<PaginationResultType<Brand>> {
    const [data, count] = await this.brandService.findManyWithPagination({
      page,
      limit,
    });
    return customPagination(data, count, { page, limit });
  }

  @Get('get-all')
  @HttpCode(HttpStatus.OK)
  async getAll(): Promise<Brand[]> {
    return await this.brandService.getAllBrand();
  }

  @SerializeOptions({ groups: ['admin'] })
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number): Promise<NullableType<Brand>> {
    return await this.brandService.findOne({ id: id });
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('img'))
  async updateBrand(
    @Param('id') id: number,
    @UploadedFile() file: Express.Multer.File,
    @SessionAdmin() session: Admin,
    @Body() payload: UpdateBrandDto,
  ): Promise<Brand> {
    payload.img = file;
    return await this.brandService.update(id, payload, session);
  }

  @Put('reward/:id')
  @HttpCode(HttpStatus.OK)
  async updateBrandReward(
    @Param('id') id: number,
    @SessionAdmin() session: Admin,
    @Body() payload: UpdateRewardByBrandDto,
  ): Promise<Brand> {
    return await this.brandService.updateReward(id, payload, session);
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
