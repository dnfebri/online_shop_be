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
import { SubSubCategoryService } from './sub-sub-category.service';
import { CreateSubSubCategoryDto } from './dto/create-sub-sub-categories.dto';
import { UpdateSubSubCategoryDto } from './dto/update-sub-sub-categories.dto';
import { SubSubCategory } from 'src/entities/sub-sub-category.entity';
import { SubCategoryService } from '../sub-category/sub-category.service';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';

@ApiBearerAuth()
@ApiTags('Sub Sub Categories')
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/sub-sub-category',
})
export class SubSubCategoryController {
  constructor(
    private subSubCategoryService: SubSubCategoryService,
    private subCategoryService: SubCategoryService,
  ) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(
    @Body() createSubSubCategoryDto: CreateSubSubCategoryDto,
    @SessionAdmin() admin: Admin,
  ) {
    return await this.subSubCategoryService.create(
      createSubSubCategoryDto,
      admin,
    );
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
  ): Promise<InfinityPaginationResultType<SubSubCategory>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.subSubCategoryService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @SerializeOptions({
    groups: ['admin', 'category'],
  })
  @Get('/all/:sub_category_id')
  @HttpCode(HttpStatus.OK)
  async getAll(
    @Param('sub_category_id') sub_category_id: number,
  ): Promise<SubSubCategory[]> {
    return await this.subSubCategoryService.findAll(sub_category_id);
  }

  @SerializeOptions({
    groups: ['admin', 'category'],
  })
  @HttpCode(HttpStatus.OK)
  @Get('/search/:name')
  async fillterByName(
    @Param('name') name: string,
  ): Promise<NullableType<SubSubCategory[]>> {
    return await this.subSubCategoryService.fillterSubSubCategoriesByName(name);
  }

  @SerializeOptions({
    groups: ['admin', 'category'],
  })
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(
    @Param('id') id: number,
  ): Promise<NullableType<SubSubCategory>> {
    return await this.subSubCategoryService.findOne({ id });
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Body() updateSubSubCategoryDto: UpdateSubSubCategoryDto,
    @Param('id') id: number,
    @SessionAdmin() admin: Admin,
  ): Promise<SubSubCategory> {
    return await this.subSubCategoryService.update(
      id,
      updateSubSubCategoryDto,
      admin,
    );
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
    return await this.subSubCategoryService.softDelete(id, admin);
  }
}
