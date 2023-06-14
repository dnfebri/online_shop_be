import { Module } from '@nestjs/common';
import { SettingService } from './setting.service';

@Module({
  controllers: [],
  providers: [SettingService],
})
export class SettingModule {}
