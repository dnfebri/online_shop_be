import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CoinMutation } from 'src/entities/coin-mutation.entity';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { CoinService } from './coin.service';
import { customPagination } from 'src/shared/utils/pagination';

@ApiBearerAuth()
@ApiTags('Coin')
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/coin',
})
export class CoinController {
  constructor(private coinService: CoinService) {}

  @Get('mutation')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async coinMutation(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<PaginationResultType<CoinMutation>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;
    const [data, count] = await this.coinService.coinMutation({ page, limit });
    return customPagination(data, count, { page, limit });
  }
}
