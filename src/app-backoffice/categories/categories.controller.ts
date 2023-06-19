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
import { CreateCategoryDto } from './dto/create-categories.dto';
import { CategoriesService } from './categories.service';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
// import { Categories } from './entities/categories.entity';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { UpdateCategoryDto } from './dto/update-categories.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { Category } from 'src/entities/category.entity';

@ApiBearerAuth()
@ApiTags('Categories')
@UseGuards(AuthGuard('jwt'))
@Controller({
  version: '1',
  path: 'categories',
})
export class CategoriesController {
  constructor(private categoryService: CategoriesService) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(@Body() createCategoryDto: CreateCategoryDto) {
    return await this.categoryService.create(createCategoryDto);
  }

  @SerializeOptions({
    groups: ['admin'],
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

    return infinityPagination(
      await this.categoryService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number): Promise<NullableType<Category>> {
    return await this.categoryService.findById({ id: id });
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Body() updateCategoryDto: UpdateCategoryDto,
    @Param('id') id: number,
  ): Promise<Category> {
    return await this.categoryService.update(updateCategoryDto, id);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    return await this.categoryService.softDelete(id);
  }
}
