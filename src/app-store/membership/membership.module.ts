import { Module } from '@nestjs/common';
import { MembershipService } from './membership.service';
import { MembershipController } from './membership.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserMembership } from 'src/entities/user-membership.entity';
import { Reward } from 'src/entities/reward.entity';
import { OrderItem } from 'src/entities/order-item.entity';
import { UsersModule } from '../user/user.module';
import { ReferralModule } from '../referral/referral.module';
import { Order } from 'src/entities/order.entity';
import { RewardModule } from 'src/app-backoffice/reward/reward.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserMembership, Reward, OrderItem, Order]),
    UsersModule,
    ReferralModule,
    RewardModule,
  ],
  providers: [MembershipService],
  controllers: [MembershipController],
  exports: [MembershipService],
})
export class MembershipModule {}
