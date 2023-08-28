import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubCategory } from 'src/entities/sub-category.entity';
import { SubCategorySeedService } from './sub-category-seed.service';

@Module({
  imports: [TypeOrmModule.forFeature([SubCategory])],
  providers: [SubCategorySeedService],
  exports: [SubCategorySeedService],
})
export class SubCategorySeedModule {}
