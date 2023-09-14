import { Module } from '@nestjs/common';
import { WidgetTopAffiliateController } from './widget-top-affiliate.controller';
import { WidgetTopAffiliateService } from './widget-top-affiliate.service';

@Module({
  controllers: [WidgetTopAffiliateController],
  providers: [WidgetTopAffiliateService],
})
export class WidgetTopAffiliateModule {}
