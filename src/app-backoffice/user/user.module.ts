import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { UserMembership } from 'src/entities/user-membership.entity';
import { AdminLogModule } from '../admin-log/admin-log.module';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserMembership]), AdminLogModule],
  controllers: [UserController],
  providers: [UserService],
})
export class UserBackofficeModule {}
