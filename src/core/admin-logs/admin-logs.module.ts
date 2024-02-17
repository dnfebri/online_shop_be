import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminActivity } from 'src/entities/admin-activity.entity';
import { AdminLogsService } from './admin-logs.service';

@Module({
  imports: [TypeOrmModule.forFeature([AdminActivity])],
  providers: [AdminLogsService],
  exports: [AdminLogsService],
})
export class AdminLogsModule {}
