import {
  Controller,
  DefaultValuePipe,
  Get,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';
import { FlashSaleService } from './flash-sale.service';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { FlashSale } from 'src/entities/flash-sale.entity';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Flash Sale')
@Controller({
  path: 'flash-sale',
  version: '1',
})
export class FlashSaleController {
  constructor(private readonly flashSaleService: FlashSaleService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<FlashSale>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.flashSaleService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }
}
