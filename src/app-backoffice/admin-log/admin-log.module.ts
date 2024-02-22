import { Module } from '@nestjs/common';
import { AdminLogController } from './admin-log.controller';
import { AdminLogService } from './admin-log.service';
import { TypeOrmModule } from '@nestjs/typeorm';
// import { AdminLog } from 'src/entities/admin-log.entity';
import { AdminActivity } from 'src/entities/admin-activity.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AdminActivity])],
  controllers: [AdminLogController],
  providers: [AdminLogService],
  exports: [AdminLogService],
})
export class AdminLogModule {}
