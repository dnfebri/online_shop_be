import { Module } from '@nestjs/common';
import { SliderBannerController } from './slider-banner.controller';
import { SliderBannerService } from './slider-banner.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SliderBanner } from 'src/entities/slider-banner.entity';
import { FilesModule } from 'src/core/file/file.module';

@Module({
  imports: [TypeOrmModule.forFeature([SliderBanner]), FilesModule],
  controllers: [SliderBannerController],
  providers: [SliderBannerService],
  exports: [SliderBannerService],
})
export class SliderBannerModule {}
