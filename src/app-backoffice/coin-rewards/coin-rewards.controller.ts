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
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CreateCoinRewardsDTO } from './dto/create-coin-rewards.dto';
// import { CoinRewards } from 'src/entities/coin-rewards.entity';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { CoinRewardsService } from './coin-rewards.service';
import { CoinRewards } from 'src/entities/coin-rewards.entity';
import { UpdateCoinRewardsDTO } from './dto/update-coin-rewards.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { customPagination } from 'src/shared/utils/pagination';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';

@ApiBearerAuth()
@ApiTags('Coin Rewards')
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/coin-rewards',
})
export class CoinRewardsController {
  constructor(private coinRewardService: CoinRewardsService) {}

  @Post()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'thumbnails', maxCount: 5 },
      { name: 'banners', maxCount: 5 },
    ]),
  )
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() payload: CreateCoinRewardsDTO,
    @UploadedFiles()
    files: {
      thumbnails: Express.Multer.File[];
      banners: Express.Multer.File[];
    },
    @SessionAdmin() admin: Admin,
  ): Promise<CoinRewards> {
    payload.thumbnails = files.thumbnails[0];
    payload.banners = files.banners[0];
    return await this.coinRewardService.create(payload, admin);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'category_id', required: false })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('category_id') category_id?: number,
  ): Promise<PaginationResultType<CoinRewards>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    const [data, count] = await this.coinRewardService.findManyWithPagination(
      {
        page,
        limit,
      },
      category_id,
    );
    return customPagination(data, count, { page, limit });
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number): Promise<NullableType<CoinRewards>> {
    return await this.coinRewardService.findOne({ id: id });
  }

  @Put(':id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'thumbnails', maxCount: 5 },
      { name: 'banners', maxCount: 5 },
    ]),
  )
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: number,
    @Body() payload: UpdateCoinRewardsDTO,
    @UploadedFiles()
    files: {
      thumbnails: Express.Multer.File[];
      banners: Express.Multer.File[];
    },
    @SessionAdmin() admin: Admin,
  ): Promise<CoinRewards> {
    if (files.banners) {
      payload.banners = files.banners[0];
    }
    if (files.thumbnails) {
      payload.thumbnails = files.thumbnails[0];
    }
    return await this.coinRewardService.update(id, payload, admin);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('id') id: number,
    @SessionAdmin() admin: Admin,
  ): Promise<void> {
    await this.coinRewardService.delete(id, admin);
  }
}
