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
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { WidgetTopAffiliateService } from './widget-top-affiliate.service';
import { CreateWdigetTopAffiliateDTO } from './dto/create-widget-top-affiliate.dto';
import { WidgetTopAffiliate } from 'src/entities/widget-top-affiliate.entity';
import { ApiBearerAuth, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { UpdateWidgetTopAffiliateDTO } from './dto/update-widget-top-affiliate.dto';
import {
  FileFieldsInterceptor,
  FileInterceptor,
} from '@nestjs/platform-express';
import { customPagination } from 'src/shared/utils/pagination';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { CreateNewRewardDTO } from './dto/create-new-reward.dto';
import { UpdateRewardDTO } from './dto/update-reward.dto';
import { UpdateBannerDTO } from './dto/update-banner.dto';
import { UpdatePeriodeDTO } from './dto/update-periode.dto';
import { UpdateTNCDTO } from './dto/update-tnc.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';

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
  ): Promise<PaginationResultType<WidgetTopAffiliate>> {
    if (limit > 50) {
      limit = 50;
    }

    const [data, count] =
      await this.widgetTopAffiliateService.findManyWithPagination({
        page,
        limit,
      });

    return customPagination(data, count, { page, limit });
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(
    @Param('id') id: number,
  ): Promise<NullableType<WidgetTopAffiliate>> {
    return await this.widgetTopAffiliateService.findOne({ id: id });
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: number,
    @Body() data: UpdateWidgetTopAffiliateDTO,
  ): Promise<WidgetTopAffiliate> {
    return this.widgetTopAffiliateService.update(data, id);
  }

  @Post('/')
  @HttpCode(HttpStatus.CREATED)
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
    @UploadedFiles()
    files: {
      imgs: Express.Multer.File[];
      file: Express.Multer.File[];
    },
    @SessionAdmin() admin: Admin,
  ): Promise<WidgetTopAffiliate> {
    data.imgs = files.imgs;
    data.file = files.file[0];
    return await this.widgetTopAffiliateService.create(data, admin);
  }

  @Put('/reward/:id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  @HttpCode(HttpStatus.OK)
  async updateReward(
    @Param('id') id: number,
    @Body() payload: UpdateRewardDTO,
    @UploadedFile() file: Express.Multer.File,
    @SessionAdmin() admin: Admin,
  ): Promise<WidgetTopAffiliate> {
    payload.file = file;
    return await this.widgetTopAffiliateService.updateReward(
      id,
      payload,
      admin,
    );
  }

  @Put('/banner/:id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  @HttpCode(HttpStatus.OK)
  async updateBanner(
    @Param('id') id: number,
    @Body() payload: UpdateBannerDTO,
    @UploadedFile() file: Express.Multer.File,
    @SessionAdmin() admin: Admin,
  ): Promise<WidgetTopAffiliate> {
    payload.file = file;
    return await this.widgetTopAffiliateService.updateBanner(
      id,
      payload,
      admin,
    );
  }

  @Put('/periode/:id')
  @HttpCode(HttpStatus.OK)
  async updatePeriode(
    @Param('id') id: number,
    @Body() payload: UpdatePeriodeDTO,
    @SessionAdmin() admin: Admin,
  ): Promise<WidgetTopAffiliate> {
    return await this.widgetTopAffiliateService.updatePeriode(
      id,
      payload,
      admin,
    );
  }

  @Put('/tnc/:id')
  @HttpCode(HttpStatus.OK)
  async updateTNC(
    @Param('id') id: number,
    @Body() payload: UpdateTNCDTO,
    @SessionAdmin() admin: Admin,
  ): Promise<WidgetTopAffiliate> {
    return await this.widgetTopAffiliateService.updateTNC(id, payload, admin);
  }

  @Post('new-reward/:id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  @HttpCode(HttpStatus.OK)
  async createNewReward(
    @Param('id') id: number,
    @Body() payload: CreateNewRewardDTO,
    @UploadedFile() file: Express.Multer.File,
    @SessionAdmin() admin: Admin,
  ): Promise<WidgetTopAffiliate> {
    payload.file = file;
    return await this.widgetTopAffiliateService.createReward(
      id,
      payload,
      admin,
    );
  }

  @Delete('/reward/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteReward(
    @Param('id') id: number,
    @Query('no') no: string,
    @SessionAdmin() admin: Admin,
  ): Promise<void> {
    await this.widgetTopAffiliateService.deleteReward(id, no, admin);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('id') id: number,
    @SessionAdmin() admin: Admin,
  ): Promise<void> {
    return await this.widgetTopAffiliateService.delete(id, admin);
  }
}
