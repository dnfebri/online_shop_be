import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ReferralService } from 'src/app-store/referral/referral.service';
import { User } from 'src/entities/user.entity';
import { UserStatus } from 'src/enums';
import { generateRandomString } from 'src/shared/utils/random-string';
import { Repository } from 'typeorm';

@Injectable()
export class UserSeedService {
  constructor(
    @InjectRepository(User)
    private repository: Repository<User>,
    private referralService: ReferralService,
  ) {}

  async run() {
    const countUser = await this.repository.count();
    if (countUser == 0) {
      const parentReferral = generateRandomString(10);
      await this.repository.save(
        this.repository.create({
          name: 'Parent user',
          email: 'parent@example.com',
          phone: '08222222',
          password: 'secret',
          status: UserStatus.ACTIVE,
          referral_code: parentReferral,
        }),
      );
      const childReferral = await this.referralService.create({
        code: generateRandomString(10),
        parent_code: parentReferral,
      });
      await this.repository.save(
        this.repository.create({
          name: 'Child User',
          email: 'child@example.com',
          phone: '08111111',
          password: 'secret',
          status: UserStatus.ACTIVE,
          referral_code: childReferral.code,
          referral_parent: parentReferral,
        }),
      );
    }
  }
}
