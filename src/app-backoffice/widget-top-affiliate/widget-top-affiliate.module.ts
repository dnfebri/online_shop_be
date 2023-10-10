import { Module } from '@nestjs/common';
import { WidgetTopAffiliateController } from './widget-top-affiliate.controller';
import { WidgetTopAffiliateService } from './widget-top-affiliate.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WidgetTopAffiliate } from 'src/entities/widget-top-affiliate.entity';
import { SocketModule } from 'src/socket/socket.module';
import { AdminLogModule } from '../admin-log/admin-log.module';
import { FilesModule } from 'src/core/file/file.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([WidgetTopAffiliate]),
    SocketModule,
    AdminLogModule,
    FilesModule,
  ],
  controllers: [WidgetTopAffiliateController],
  providers: [WidgetTopAffiliateService],
  exports: [WidgetTopAffiliateService],
})
export class WidgetTopAffiliateModule {}
