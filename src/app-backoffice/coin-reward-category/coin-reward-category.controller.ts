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
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { CoinRewardCategoryService } from './coin-reward-category.service';
import { CreateCoinRewardCategoryDTO } from './dto/create-coin-reward-category.dto';
import { CoinRewardCategory } from 'src/entities/coin-reward-category.entity';
import { customPagination } from 'src/shared/utils/pagination';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { FileInterceptor } from '@nestjs/platform-express';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';

@ApiBearerAuth()
@ApiTags('Coin Reward Category')
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/coin-reward-category',
})
export class CoinRewardCategoryController {
  constructor(private coinRewardCategoryServive: CoinRewardCategoryService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('icon'))
  async create(
    @Body() payload: CreateCoinRewardCategoryDTO,
    @UploadedFile() icon: Express.Multer.File,
    @SessionAdmin() admin: Admin,
  ): Promise<CoinRewardCategory> {
    payload.icon = icon;
    return await this.coinRewardCategoryServive.create(payload, admin);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async finAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<PaginationResultType<CoinRewardCategory>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;
    const [data, count] =
      await this.coinRewardCategoryServive.findManyWithPagination({
        limit: limit,
        page: page,
      });
    return customPagination(data, count, { page, limit });
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(
    @Param('id') id: number,
  ): Promise<NullableType<CoinRewardCategory>> {
    return await this.coinRewardCategoryServive.findOne({ id: id });
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('icon'))
  async update(
    @Param('id') id: number,
    @Body() payload: CreateCoinRewardCategoryDTO,
    @UploadedFile() icon: Express.Multer.File,
    @SessionAdmin() admin: Admin,
  ): Promise<CoinRewardCategory> {
    payload.icon = icon;
    return await this.coinRewardCategoryServive.update(id, payload, admin);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('id') id: number,
    @SessionAdmin() admin: Admin,
  ): Promise<void> {
    await this.coinRewardCategoryServive.delete(id, admin);
  }
}
