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
import { BalanceService } from './balance.service';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { User } from 'src/entities/user.entity';
import { BalanceMutation } from 'src/entities/balance-mutation.entity';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Balance')
@Controller({
  path: 'balance',
  version: '1',
})
export class BalanceController {
  constructor(private readonly balanceService: BalanceService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @SessionUser() user: User,
  ): Promise<InfinityPaginationResultType<BalanceMutation>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.balanceService.findManyWithPagination(
        {
          page,
          limit,
        },
        user,
      ),
      { page, limit },
    );
  }
}
