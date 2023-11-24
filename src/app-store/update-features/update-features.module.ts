import { Module } from '@nestjs/common';
import { UpdateFeaturesController } from './update-features.controller';
import { UpdateFeaturesService } from './update-features.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UpdateFeatures } from 'src/entities/update-features.entity';

@Module({
  imports: [TypeOrmModule.forFeature([UpdateFeatures])],
  controllers: [UpdateFeaturesController],
  providers: [UpdateFeaturesService],
})
export class UpdateFeaturesModule {}
