import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../../entities/user.entity';
import { IsExist } from 'src/shared/validators/is-exists.validator';
import { IsNotExist } from 'src/shared/validators/is-not-exists.validator';
import { ReferralModule } from '../referral/referral.module';
import { UserController } from './user.controller';
import { CartModule } from '../cart/cart.module';

@Module({
  imports: [TypeOrmModule.forFeature([User]), ReferralModule, CartModule],
  providers: [IsExist, IsNotExist, UsersService],
  exports: [UsersService],
  controllers: [UserController],
})
export class UsersModule {}
