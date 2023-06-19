import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ShippingsService } from './shippings.service';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { CreateShippingDto } from './dto/create-shippings.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { UpdateShippingDto } from './dto/update-shippings.dto';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { ShippingExpedition } from 'src/entities/shipping-expeditions.entity';

@ApiTags('Backoffice Shippings')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  version: '1',
  path: '/backoffice/shippings',
})
export class ShippingsController {
  constructor(private shippingService: ShippingsService) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(@Body() data: CreateShippingDto): Promise<ShippingExpedition> {
    return await this.shippingService.create(data);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<ShippingExpedition>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.shippingService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.CREATED)
  @Get(':id')
  async findOne(
    @Param('id') id: string,
  ): Promise<NullableType<ShippingExpedition>> {
    return await this.shippingService.findById({ id: id });
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.CREATED)
  @Put(':id')
  async update(
    @Body() data: UpdateShippingDto,
    @Param('id') id: string,
  ): Promise<ShippingExpedition> {
    return await this.shippingService.update(data, id);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return await this.shippingService.softDelete(id);
  }
}
