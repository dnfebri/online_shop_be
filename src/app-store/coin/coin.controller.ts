import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CoinService } from './coin.service';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { User } from 'src/entities/user.entity';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { CoinMutation } from 'src/entities/coin-mutation.entity';
import { customPagination } from 'src/shared/utils/pagination';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Coin')
@Controller({
  path: 'coin',
  version: '1',
})
export class CoinController {
  constructor(private coinService: CoinService) {}

  @Get('mutation')
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async coinMutation(
    @SessionUser() user: User,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<PaginationResultType<CoinMutation>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;
    const [data, count] = await this.coinService.coinMutation(
      { page, limit },
      user,
    );
    return customPagination(data, count, { page, limit });
  }
}
