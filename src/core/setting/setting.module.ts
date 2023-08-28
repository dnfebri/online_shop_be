import { Global, Module } from '@nestjs/common';
import { SettingService } from './setting.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Setting } from '../../entities/setting.entity';
import { SettingController } from './setting.controller';
import { AdminLogModule } from 'src/app-backoffice/admin-log/admin-log.module';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([Setting]), AdminLogModule],
  controllers: [SettingController],
  providers: [SettingService],
  exports: [SettingService],
})
export class SettingModule {}
