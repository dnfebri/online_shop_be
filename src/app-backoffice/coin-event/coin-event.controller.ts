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
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { CoinEventService } from './coin-event.service';
import { customPagination } from 'src/shared/utils/pagination';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { CoinEvent } from 'src/entities/coin-event.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { CreateCoinEventDTO } from './dto/create-coin-event.dto';
import { UpdateCoinEventDTO } from './dto/update-coin-event.dto';
import { FilesInterceptor } from '@nestjs/platform-express';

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

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FilesInterceptor('banners'))
  async create(
    @UploadedFiles() files: Express.Multer.File,
    @Body() payload: CreateCoinEventDTO,
  ): Promise<CoinEvent> {
    if (files) {
      payload.banners = files[0];
    }
    return await this.coinEventService.create(payload);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(@Param('id') id: number, @Body() payload: UpdateCoinEventDTO) {
    return await this.coinEventService.update(id, payload);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: number): Promise<void> {
    await this.coinEventService.delete(id);
  }
}
