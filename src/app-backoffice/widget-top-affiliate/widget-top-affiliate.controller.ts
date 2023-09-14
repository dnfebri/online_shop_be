import {
  Body,
  Controller,
  DefaultValuePipe,
  Get,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  Post,
  Query,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { WidgetTopAffiliateService } from './widget-top-affiliate.service';
import { CreateWdigetTopAffiliateDTO } from './create-widget-top-affiliate.dto';
import { WidgetTopAffiliate } from 'src/entities/widget-top-affiliate.entity';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';

@ApiBearerAuth()
@ApiTags('Widget Top Affiliate')
@UseGuards(AuthAdminGuard)
@Controller({
  path: '/backoffice/widget-top-affiliate',
  version: '1',
})
@SerializeOptions({
  groups: ['admin'],
})
@Controller('widget-top-affiliate')
export class WidgetTopAffiliateController {
  constructor(private widgetTopAffiliateService: WidgetTopAffiliateService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<WidgetTopAffiliate>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.widgetTopAffiliateService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @Post('/')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() data: CreateWdigetTopAffiliateDTO,
    // @Request() req: any,
  ): Promise<WidgetTopAffiliate> {
    return await this.widgetTopAffiliateService.create(data);
    // const product = await this.productService.findOne({ id: data.product_id });
    // if (res) {
    //   await this.adminLogService.createLog({
    //     name: req.user.name,
    //     role: req.user.role.name,
    //     action_type: 'create',
    //     action: `create -> flash_sale -> ${product.name}`,
    //   });
    // }
  }
}
