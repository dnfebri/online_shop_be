import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Delete,
  Param,
  SerializeOptions,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Put,
  Request,
  NotFoundException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { SliderBannerService } from './slider-banner.service';
import { CreateSliderBannerDTO } from './dto/slider-banner-create.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { SliderBanner } from 'src/entities/slider-banner.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { AdminLogService } from '../admin-log/admin-log.service';

@ApiTags('SliderBanner')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/slider-banner',
})
export class SliderBannerController {
  constructor(
    private readonly sliderBannerService: SliderBannerService,
    private readonly adminLogService: AdminLogService,
  ) {}

  @HttpCode(HttpStatus.OK)
  @Get()
  async getBanners(): Promise<SliderBanner[]> {
    return await this.sliderBannerService.findAll();
  }

  @HttpCode(HttpStatus.OK)
  @Get(':id')
  async getBanner(
    @Param('id') id: number,
  ): Promise<NullableType<SliderBanner>> {
    return await this.sliderBannerService.findOne({ id });
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('img'))
  async createBanner(
    @Body() data: CreateSliderBannerDTO,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ): Promise<SliderBanner> {
    data.img = file;
    const res = await this.sliderBannerService.createBanner(data);
    if (res) {
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'create',
        action: `create -> slider banner -> ${data.name}`,
      });
    }
    return res;
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.OK)
  @Put(':id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('img'))
  async updateBanner(
    @Param('id') id: number,
    @Body() data: CreateSliderBannerDTO,
    @UploadedFile() file: Express.Multer.File,
    @Request() req: any,
  ): Promise<SliderBanner> {
    if (file) data.img = file;
    const sliderBanner = await this.sliderBannerService.findOne({ id: id });
    if (!sliderBanner) {
      throw new NotFoundException();
    }
    const res = await this.sliderBannerService.updateBanner({ id }, data);
    if (res) {
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'create',
        action: `update -> slider banner -> ${sliderBanner.name}`,
        old: {
          name: sliderBanner.name,
          link: sliderBanner.link,
          img: sliderBanner.img,
        },
        new: {
          name: data.name,
          link: data.link,
          img: data.img ? file.originalname : 'Tidak merubah gambar',
        },
      });
    }
    return res;
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async deleteBanner(@Param('id') id: number, @Request() req: any) {
    const sliderBanne = await this.sliderBannerService.findOne({ id: id });
    if (!sliderBanne) throw new NotFoundException();
    await this.adminLogService.createLog({
      name: req.user.name,
      role: req.user.role.name,
      action_type: 'delete',
      action: `delete -> slider banner -> ${sliderBanne.name}`,
    });
    return await this.sliderBannerService.deleteBanner(id);
  }
}
