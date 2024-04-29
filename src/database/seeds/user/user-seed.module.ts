import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { UserSeedService } from './user-seed.service';
import { UserMembership } from 'src/entities/user-membership.entity';
import { Address } from 'src/entities/address.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, UserMembership, Address])],
  providers: [UserSeedService],
  exports: [UserSeedService],
})
export class UserSeedModule {}
