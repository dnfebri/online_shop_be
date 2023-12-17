import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { CoinSettingsService } from './coin-settings.service';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { customPagination } from 'src/shared/utils/pagination';
import { CreateCoinSettingsDto } from './dto/create-coin-settings.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { CoinSettings } from 'src/entities/coin-settings.entity';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';

@ApiBearerAuth()
@ApiTags('Coin Settings')
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/coin-settings',
})
export class CoinSettingsController {
  constructor(private coinSettingService: CoinSettingsService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<PaginationResultType<CoinSettings>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    const [data, count] = await this.coinSettingService.findManyWithPagination({
      page,
      limit,
    });
    return customPagination(data, count, { page, limit });
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number): Promise<NullableType<CoinSettings>> {
    return await this.coinSettingService.findOne({ id: id });
  }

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
    @Body() payload: CreateCoinSettingsDto,
    @UploadedFiles()
    files: {
      thumbnails: Express.Multer.File[];
      banners: Express.Multer.File[];
    },
  ): Promise<CoinSettings> {
    payload.thumbnails = files.thumbnails;
    payload.banners = files.banners;
    return await this.coinSettingService.create(payload);
  }
}
