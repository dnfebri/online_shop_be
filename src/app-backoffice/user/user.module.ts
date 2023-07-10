import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { UserMembership } from 'src/entities/user-membership.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserMembership])],
  controllers: [UserController],
  providers: [UserService],
})
export class UserBackofficeModule {}
