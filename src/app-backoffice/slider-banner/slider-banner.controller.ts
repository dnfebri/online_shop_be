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
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { SliderBannerService } from './slider-banner.service';
import { CreateSliderBannerDTO } from './dto/slider-banner-create.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { SliderBanner } from 'src/entities/slider-banner.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';

@ApiTags('SliderBanner')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/slider-banner',
})
export class SliderBannerController {
  constructor(private readonly sliderBannerService: SliderBannerService) {}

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
    @SessionAdmin() admin: Admin,
  ): Promise<SliderBanner> {
    data.img = file;
    return await this.sliderBannerService.createBanner(data, admin);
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
    @SessionAdmin() admin: Admin,
  ): Promise<SliderBanner> {
    if (file) data.img = file;
    return await this.sliderBannerService.updateBanner({ id }, data, admin);
  }

  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async deleteBanner(@Param('id') id: number, @SessionAdmin() admin: any) {
    return await this.sliderBannerService.deleteBanner(id, admin);
  }
}
