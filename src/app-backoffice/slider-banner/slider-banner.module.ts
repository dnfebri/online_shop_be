import { Module } from '@nestjs/common';
import { SliderBannerController } from './slider-banner.controller';
import { SliderBannerService } from './slider-banner.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SliderBanner } from 'src/entities/slider-banner.entity';
import { FilesModule } from 'src/core/file/file.module';
import { AdminLogModule } from '../admin-log/admin-log.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([SliderBanner]),
    FilesModule,
    AdminLogModule,
  ],
  controllers: [SliderBannerController],
  providers: [SliderBannerService],
  exports: [SliderBannerService],
})
export class SliderBannerModule {}
