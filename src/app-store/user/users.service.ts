import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { DeepPartial, Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from '../../entities/user.entity';
import { NullableType } from '../../shared/types/nullable.type';
import { generateRandomString } from 'src/shared/utils/random-string';
import { ReferralService } from '../referral/referral.service';
import { MembershipStatus, UserStatus } from 'src/enums';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private referralService: ReferralService,
  ) {}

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
      const parent = await this.usersRepository.findOne({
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

      data.referral_parent = parent.referral_code;

      await this.referralService.create({
        code: data.referral_code,
        parent_code: parent.referral_code,
      });
    }

    return this.usersRepository.save(this.usersRepository.create(data));
  }

  findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<User[]> {
    return this.usersRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  findOne(fields: EntityCondition<User>): Promise<NullableType<User>> {
    return this.usersRepository.findOne({
      where: fields,
      select: { membership: { status: true } },
      relations: {
        membership: true,
      },
    });
  }

  update(id: string, payload: DeepPartial<User>): Promise<User> {
    return this.usersRepository.save(
      this.usersRepository.create({
        id,
        ...payload,
      }),
    );
  }

  async softDelete(id: string): Promise<void> {
    await this.usersRepository.softDelete(id);
  }
}
