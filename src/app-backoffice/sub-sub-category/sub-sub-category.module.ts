import { Module } from '@nestjs/common';
import { SubSubCategoryController } from './sub-sub-category.controller';
import { SubSubCategoryService } from './sub-sub-category.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SubSubCategory } from 'src/entities/sub-sub-category.entity';
import { AdminLogModule } from '../admin-log/admin-log.module';
import { SubCategoryModule } from '../sub-category/sub-category.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([SubSubCategory]),
    AdminLogModule,
    SubCategoryModule,
  ],
  controllers: [SubSubCategoryController],
  providers: [SubSubCategoryService],
  exports: [SubSubCategoryService],
})
export class SubSubCategoryModule {}
