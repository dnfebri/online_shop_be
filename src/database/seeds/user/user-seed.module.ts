import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { UserSeedService } from './user-seed.service';
import { ReferralModule } from 'src/app-store/referral/referral.module';

@Module({
  imports: [TypeOrmModule.forFeature([User]), ReferralModule],
  providers: [UserSeedService],
  exports: [UserSeedService],
})
export class UserSeedModule {}
