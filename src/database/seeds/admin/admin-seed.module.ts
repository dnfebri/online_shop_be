import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminSeedService } from './admin-seed.service';
import { Admin } from 'src/entities/admin.entity';
import { RoleModule } from 'src/app-backoffice/role/role.module';

@Module({
  imports: [TypeOrmModule.forFeature([Admin]), RoleModule],
  providers: [AdminSeedService],
  exports: [AdminSeedService],
})
export class AdminSeedModule {}
