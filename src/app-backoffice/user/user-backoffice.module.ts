import { Module } from '@nestjs/common';
import { UserController } from './user-backoffice.controller';
import { UserService } from './user-backoffice.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/app-store/user/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UserController],
  providers: [UserService],
})
export class UserBackofficeModule {}
