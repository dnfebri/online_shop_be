import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Admin } from '../../entities/admin.entity';
import { RoleModule } from '../role/role.module';
import { UserBackofficeModule } from '../user/user.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Admin]),
    RoleModule,
    UserBackofficeModule,
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
