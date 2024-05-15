import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { Repository } from 'typeorm';
import { CreateUserDto } from './dto/crete-user.dto';
import { generateRandomString } from 'src/shared/utils/random-string';
import { MembershipStatus, UserStatus } from 'src/enums';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findOne(condition: EntityCondition<User>): Promise<NullableType<User>> {
    const user = await this.userRepository.findOne({ where: condition });
    return user;
  }

  async findUser(
    condition: EntityCondition<User>,
  ): Promise<NullableType<User>> {
    const user = await this.userRepository.findOne({ where: condition });

    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    return user;
  }

  async create(payload: CreateUserDto): Promise<User> {
    let isUnique = false;

    const data = Object.assign(payload, {
      referral_code: '',
      referral_parent: '',
    });

    while (!isUnique) {
      data.referral_code = generateRandomString(10);
      const user = await this.findOne({
        referral_code: data.referral_code,
      });

      if (!user) isUnique = true;
    }

    if (payload.referral) {
      const parent = await this.userRepository.findOne({
        loadEagerRelations: false,
        relations: {
          membership: true,
        },
        where: {
          referral_code: payload.referral,
          status: UserStatus.ACTIVE,
          membership: {
            status: MembershipStatus.ACTIVE,
          },
        },
      });

      if (!parent) throw new BadRequestException('Invalid referral code');

      Object.assign(data, { parent: { id: parent.id } });
    }

    return this.userRepository.save(this.userRepository.create(data));
  }
}
