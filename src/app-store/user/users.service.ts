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

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private referralService: ReferralService,
  ) {}

  async create(createProfileDto: CreateUserDto): Promise<User> {
    let code = '';
    let isUnique = false;
    let user: User | null;

    while (!isUnique) {
      code = generateRandomString(10);
      user = await this.findOne({
        referral_code: code,
      });

      if (!user) isUnique = true;
    }

    Object.assign(createProfileDto, { code: code });

    if (createProfileDto.referral_code) {
      const user = await this.usersRepository
        .createQueryBuilder('user')
        .leftJoinAndSelect('user.membership', 'membership')
        .where('user.code = :code', { code: createProfileDto.referral_code })
        .andWhere('user.status = :status', { status: 'active' })
        .andWhere('membership.status = :status', { status: 'active' })
        .getOne();

      if (!user) throw new BadRequestException('Invalid referral code');

      await this.referralService.create({
        code: code,
        parent_code: createProfileDto.referral_code,
      });

      Object.assign(createProfileDto, {
        referral_code: createProfileDto.referral_code,
      });
    }

    return this.usersRepository.save(
      this.usersRepository.create(createProfileDto),
    );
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
