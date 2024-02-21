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
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { NullableType } from 'src/shared/types/nullable.type';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { CreateSubCategoryDto } from './dto/create-sub-categories.dto';
import { UpdateSubCategoryDto } from './dto/update-sub-categories.dto';
import { SubCategoryService } from './sub-category.service';
import { SubCategory } from 'src/entities/sub-category.entity';
import { CategoriesService } from '../categories/categories.service';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';

@ApiBearerAuth()
@ApiTags('Sub Categories')
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/sub-category',
})
export class SubCategoryController {
  constructor(
    private subCategoryService: SubCategoryService,
    private categoryService: CategoriesService,
  ) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(
    @Body() createCategoryDto: CreateSubCategoryDto,
    @SessionAdmin() admin: Admin,
  ) {
    return await this.subCategoryService.create(createCategoryDto, admin);
  }

  @SerializeOptions({
    groups: ['admin', 'category'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<SubCategory>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.subCategoryService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @SerializeOptions({
    groups: ['admin', 'sub_category'],
  })
  @HttpCode(HttpStatus.OK)
  @Get('/search/:name')
  async fillterByName(
    @Param('name') name: string,
  ): Promise<NullableType<SubCategory[]>> {
    return await this.subCategoryService.fillterSubCategoriesByName(name);
  }

  @SerializeOptions({
    groups: ['admin', 'category'],
  })
  @Get('/all/:category_id')
  @HttpCode(HttpStatus.OK)
  async getAll(
    @Param('category_id') category_id: number,
  ): Promise<SubCategory[]> {
    return await this.subCategoryService.findAll(category_id);
  }

  @SerializeOptions({
    groups: ['admin', 'category'],
  })
  @Get('/all')
  @HttpCode(HttpStatus.OK)
  async getAllSub(): Promise<SubCategory[]> {
    return await this.subCategoryService.findAllSub();
  }

  @SerializeOptions({
    groups: ['admin', 'category'],
  })
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number): Promise<NullableType<SubCategory>> {
    return await this.subCategoryService.findOne({ id });
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Body() updateCategoryDto: UpdateSubCategoryDto,
    @Param('id') id: number,
    @SessionAdmin() admin: Admin,
  ): Promise<SubCategory> {
    return await this.subCategoryService.update(id, updateCategoryDto, admin);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id') id: string,
    @SessionAdmin() admin: Admin,
  ): Promise<void> {
    return await this.subCategoryService.softDelete(id, admin);
  }
}
