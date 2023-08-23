import { Module } from '@nestjs/common';
import { SubSubCategorySeedService } from './sub-sub-category-seed.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubSubCategory } from 'src/entities/sub-sub-category.entity';

@Module({
  imports: [TypeOrmModule.forFeature([SubSubCategory])],
  providers: [SubSubCategorySeedService],
  exports: [SubSubCategorySeedService],
})
export class SubSubCategorySeedModule {}
