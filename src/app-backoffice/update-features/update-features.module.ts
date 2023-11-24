import { Module } from '@nestjs/common';
import { UpdateFeaturesController } from './update-features.controller';
import { UpdateFeaturesService } from './update-features.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminLogModule } from '../admin-log/admin-log.module';
import { UpdateFeatures } from 'src/entities/update-features.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UpdateFeatures]), AdminLogModule],
  controllers: [UpdateFeaturesController],
  providers: [UpdateFeaturesService],
})
export class UpdateFeaturesModule {}
