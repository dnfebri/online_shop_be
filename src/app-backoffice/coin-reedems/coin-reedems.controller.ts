import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  Query,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { customPagination } from 'src/shared/utils/pagination';
import { CoinReedemsService } from './coin-reedems.service';
import { NullableType } from 'src/shared/types/nullable.type';
import { CoinReedems } from 'src/entities/coin-reedem.entity';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { UpdateCoinReedemDTO } from './dto/update-coin-reedem.dto';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';

@ApiBearerAuth()
@ApiTags('Coin Reedems')
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/coin-reedems',
})
export class CoinReedemsController {
  constructor(private coinReedemService: CoinReedemsService) {}
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<PaginationResultType<CoinReedems>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;
    const [data, count] = await this.coinReedemService.findManyWithPagination({
      page,
      limit,
    });
    return customPagination(data, count, { page, limit });
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number): Promise<NullableType<CoinReedems>> {
    return await this.coinReedemService.findOne({ id: id });
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: number,
    @Body() payload: UpdateCoinReedemDTO,
    @SessionAdmin() admin: Admin,
  ): Promise<CoinReedems> {
    return await this.coinReedemService.update(id, payload, admin);
  }
}
