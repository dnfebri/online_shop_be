import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { User } from 'src/entities/user.entity';
import { Product } from 'src/entities/product.entity';
import { UserMembership } from 'src/entities/user-membership.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Order, User, Product, UserMembership])],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
