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
import { WidgetTopAffiliateModule } from 'src/app-backoffice/widget-top-affiliate/widget-top-affiliate.module';
import { SocketModule } from 'src/socket/socket.module';
import { DashboardNotification } from 'src/entities/dashboard-notification.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserMembership,
      Reward,
      OrderItem,
      Order,
      DashboardNotification,
    ]),
    UsersModule,
    ReferralModule,
    WidgetTopAffiliateModule,
    SocketModule,
  ],
  providers: [MembershipService],
  controllers: [MembershipController],
  exports: [MembershipService],
})
export class MembershipModule {}
