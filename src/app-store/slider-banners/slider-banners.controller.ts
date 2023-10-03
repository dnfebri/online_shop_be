import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SliderBannerService } from 'src/app-backoffice/slider-banner/slider-banner.service';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';

@ApiTags('SliderBanner')
@Controller({
  path: '/slider-banner',
  version: '1',
})
export class SliderBannersController {
  constructor(private readonly sliderBannerService: SliderBannerService) {}

  @HttpCode(HttpStatus.OK)
  @Get()
  async getBanners(): Promise<OkResponse<object>> {
    return okTransform(await this.sliderBannerService.findAll());
  }
}
