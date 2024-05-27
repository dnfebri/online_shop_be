import { Module } from '@nestjs/common';
import { MembershipUserService } from './membership-user.service';
import { MembershipUserController } from './membership-user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserMembership } from 'src/entities/user-membership.entity';
import { UsersModule } from 'src/app-store/user/user.module';
import { ReferralModule } from 'src/app-store/referral/referral.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserMembership]),
    UsersModule,
    ReferralModule,
  ],
  providers: [MembershipUserService],
  controllers: [MembershipUserController],
})
export class MembershipUserModule {}
