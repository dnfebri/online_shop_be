import { Module } from '@nestjs/common';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { UserMembership } from 'src/entities/user-membership.entity';
import { AdminLogModule } from '../admin-log/admin-log.module';
import { NewCustomer } from 'src/entities/new-customer.entity';
import { Order } from 'src/entities/order.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, UserMembership, NewCustomer, Order]),
    AdminLogModule,
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserBackofficeModule {}
