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
import { CoinEventService } from './coin-event.service';
import { customPagination } from 'src/shared/utils/pagination';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { CoinEvent } from 'src/entities/coin-event.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { CreateCoinEventDTO } from './dto/create-coin-event.dto';
import { UpdateCoinEventDTO } from './dto/update-coin-event.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';

@ApiBearerAuth()
@ApiTags('Coin Event')
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/coin-event',
})
export class CoinEventController {
  constructor(private coinEventService: CoinEventService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<PaginationResultType<CoinEvent>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;
    const [data, count] = await this.coinEventService.findManyWithPagination({
      page,
      limit,
    });
    return customPagination(data, count, { page, limit });
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number): Promise<NullableType<CoinEvent>> {
    return await this.coinEventService.findOne({ id: id });
  }

  @Get('/cur/:coin_setting_id')
  @HttpCode(HttpStatus.OK)
  async findCurent(
    @Param('coin_setting_id') coin_setting_id: number,
  ): Promise<CoinEvent[]> {
    return await this.coinEventService.findCurent({
      coin_setting: { id: coin_setting_id },
    });
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('banner'))
  async create(
    @Body() payload: CreateCoinEventDTO,
    @UploadedFile() banner: Express.Multer.File,
    @SessionAdmin() admin: Admin,
  ): Promise<CoinEvent> {
    payload.banner = banner;
    return await this.coinEventService.create(payload, admin);
  }

  @Put('/cur-bundling/:coin_setting_id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('banner'))
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('coin_setting_id') coin_setting_id: number,
    @UploadedFile() banner: Express.Multer.File,
    @Body() payload: UpdateCoinEventDTO,
    @SessionAdmin() admin: Admin,
  ) {
    payload.banner = banner;
    return await this.coinEventService.updateCurentBundling(
      payload,
      coin_setting_id,
      admin,
    );
  }

  @Put('/cur-checkout/:coin_setting_id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('banner'))
  @HttpCode(HttpStatus.OK)
  async updateCurCheckout(
    @Param('coin_setting_id') coin_setting_id: number,
    @UploadedFile() banner: Express.Multer.File,
    @Body() payload: UpdateCoinEventDTO,
    @SessionAdmin() admin: Admin,
  ) {
    payload.banner = banner;
    return await this.coinEventService.updateCurentCheckout(
      payload,
      coin_setting_id,
      admin,
    );
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('id') id: number,
    @SessionAdmin() admin: Admin,
  ): Promise<void> {
    await this.coinEventService.delete(id, admin);
  }
}
