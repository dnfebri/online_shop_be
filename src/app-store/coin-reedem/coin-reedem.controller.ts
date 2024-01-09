import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';
import { CoinReedemService } from './coin-reedem.service';
import { CreateCoinReedemDto } from './dto/create-coin-reedem.dto';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { User } from 'src/entities/user.entity';
import { customPagination } from 'src/shared/utils/pagination';
import { NullableType } from 'src/shared/types/nullable.type';
import { CoinReedems } from 'src/entities/coin-reedem.entity';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Coin Reedem')
@Controller({
  path: 'coin-reedem',
  version: '1',
})
export class CoinReedemController {
  constructor(private coinReedemService: CoinReedemService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() payload: CreateCoinReedemDto,
    @SessionUser() user: User,
  ) {
    return await this.coinReedemService.create(payload, user);
  }

  @Get()
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @HttpCode(HttpStatus.OK)
  async findAll(
    @SessionUser() user: User,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    const [data, count] = await this.coinReedemService.findManyWithPagination(
      {
        page,
        limit,
      },
      user,
    );
    return customPagination(data, count, { page, limit });
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number): Promise<NullableType<CoinReedems>> {
    return await this.coinReedemService.findOne({ id: id });
  }
}
