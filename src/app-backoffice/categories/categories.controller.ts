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
  UseGuards,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-categories.dto';
import { CategoriesService } from './categories.service';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { UpdateCategoryDto } from './dto/update-categories.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { Category } from 'src/entities/category.entity';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { AdminLogService } from '../admin-log/admin-log.service';

@ApiBearerAuth()
@ApiTags('Categories')
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/categories',
})
export class CategoriesController {
  constructor(
    private categoryService: CategoriesService,
    private adminLogService: AdminLogService,
  ) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(
    @Body() createCategoryDto: CreateCategoryDto,
    @Request() req: any,
  ) {
    await this.adminLogService.createLog({
      name: req.user.name,
      role: req.user.role.name,
      action_type: 'create',
      action: `create -> category -> ${createCategoryDto.name}`,
    });
    return await this.categoryService.create(createCategoryDto);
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
  ): Promise<InfinityPaginationResultType<Category>> {
    if (limit > 50) {
      limit = 50;
    }

    console.log('first ggwp 2');

    return infinityPagination(
      await this.categoryService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @SerializeOptions({
    groups: ['admin', 'category'],
  })
  @HttpCode(HttpStatus.OK)
  @Get('/search/:name')
  async fillterByName(
    @Param('name') name: string,
  ): Promise<NullableType<Category[]>> {
    return await this.categoryService.fillterCategoriesByName(name);
  }

  @SerializeOptions({
    groups: ['admin', 'category'],
  })
  @Get('/all')
  @HttpCode(HttpStatus.OK)
  ggwp() {
    return this.categoryService.findAll();
  }

  @SerializeOptions({
    groups: ['admin', 'category'],
  })
  @Get('/last')
  @HttpCode(HttpStatus.OK)
  async getLastNestedCategory(): Promise<Category[]> {
    console.log('fck');
    return await this.categoryService.getLastNestedCategory();
  }

  @SerializeOptions({
    groups: ['admin', 'category'],
  })
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number): Promise<NullableType<Category>> {
    return await this.categoryService.findOne({ id });
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Body() updateCategoryDto: UpdateCategoryDto,
    @Param('id') id: number,
    @Request() req: any,
  ): Promise<Category> {
    const category = this.categoryService.findOne({ id });
    await this.adminLogService.createLog({
      name: req.user.name,
      role: req.user.role.name,
      action_type: 'update',
      action: `update -> category -> ${(await category).name}`,
      old: {
        name: (await category).name,
      },
      new: updateCategoryDto,
    });
    return await this.categoryService.update(id, updateCategoryDto);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string, @Request() req: any): Promise<void> {
    const newid = Number(id);
    const category = this.categoryService.findOne({ id: newid });
    await this.adminLogService.createLog({
      name: req.user.name,
      role: req.user.role.name,
      action_type: 'delete',
      action: `delete -> category -> ${(await category).name}`,
    });
    return await this.categoryService.softDelete(id);
  }
}
