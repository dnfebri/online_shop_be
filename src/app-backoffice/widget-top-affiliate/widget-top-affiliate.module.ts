import { Module } from '@nestjs/common';
import { WidgetTopAffiliateController } from './widget-top-affiliate.controller';
import { WidgetTopAffiliateService } from './widget-top-affiliate.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WidgetTopAffiliate } from 'src/entities/widget-top-affiliate.entity';

@Module({
  imports: [TypeOrmModule.forFeature([WidgetTopAffiliate])],
  controllers: [WidgetTopAffiliateController],
  providers: [WidgetTopAffiliateService],
  exports: [WidgetTopAffiliateService],
})
export class WidgetTopAffiliateModule {}
