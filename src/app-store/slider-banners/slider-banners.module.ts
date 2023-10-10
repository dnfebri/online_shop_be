import { Module } from '@nestjs/common';
import { SliderBannerModule } from 'src/app-backoffice/slider-banner/slider-banner.module';
import { SliderBannersController } from './slider-banners.controller';

@Module({
  imports: [SliderBannerModule],
  controllers: [SliderBannersController],
})
export class SliderBannersModule {}
