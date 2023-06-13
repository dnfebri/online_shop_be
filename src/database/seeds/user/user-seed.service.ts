import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/app-store/user/entities/user.entity';
import { UserStatus } from 'src/app-store/user/status.enum';
import { Repository } from 'typeorm';

@Injectable()
export class UserSeedService {
  constructor(
    @InjectRepository(User)
    private repository: Repository<User>,
  ) {}

  async run() {
    const countUser = await this.repository.count();

    if (!countUser) {
      await this.repository.save(
        this.repository.create({
          name: 'John',
          email: 'john.doe@example.com',
          phone: '08123456789',
          password: 'secret',
          status: UserStatus.ACTIVE,
        }),
      );
    }
  }
}
