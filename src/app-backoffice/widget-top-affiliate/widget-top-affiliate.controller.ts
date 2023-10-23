import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Request,
  SerializeOptions,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { WidgetTopAffiliateService } from './widget-top-affiliate.service';
import { CreateWdigetTopAffiliateDTO } from './create-widget-top-affiliate.dto';
import { WidgetTopAffiliate } from 'src/entities/widget-top-affiliate.entity';
import { ApiBearerAuth, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { UpdateWidgetTopAffiliateDTO } from './update-widget-top-affiliate.dto';
import { AdminLogService } from '../admin-log/admin-log.service';
import { FileFieldsInterceptor } from '@nestjs/platform-express';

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
  constructor(
    private widgetTopAffiliateService: WidgetTopAffiliateService,
    private adminLogService: AdminLogService,
  ) {}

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

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number) {
    return await this.widgetTopAffiliateService.findOne({ id: id });
  }

  @Get('/top-ten/:id')
  @HttpCode(HttpStatus.OK)
  async getTopTenByID(@Param('id') id: number) {
    return await this.widgetTopAffiliateService.getTopTenByID(id);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: number,
    @Body() data: UpdateWidgetTopAffiliateDTO,
  ) {
    return this.widgetTopAffiliateService.update(data, id);
  }

  @Post('/')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'imgs', maxCount: 5 },
      { name: 'file', maxCount: 1 },
    ]),
  )
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() data: CreateWdigetTopAffiliateDTO,
    @Request() req: any,
    @UploadedFiles()
    files: {
      imgs: Express.Multer.File[];
      file: Express.Multer.File[];
    },
    // @UploadedFiles() files: Express.Multer.File[],
    // @UploadedFile() file: Express.Multer.File,
  ): Promise<WidgetTopAffiliate> {
    data.imgs = files.imgs;
    data.file = files.file[0];
    const res = await this.widgetTopAffiliateService.create(data);
    if (res) {
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'create',
        action: `create -> widget top affiliate -> season ${data.season}`,
      });
    }
    return res;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: number, @Request() req: any) {
    const season = await this.widgetTopAffiliateService.findOne({ id: id });
    if (!season) {
      throw new NotFoundException();
    }
    await this.adminLogService.createLog({
      name: req.user.name,
      role: req.user.role.name,
      action_type: 'delete',
      action: `delete -> widget top affiliate -> season ${season.season}`,
    });
    return await this.widgetTopAffiliateService.delete(id);
  }
}
