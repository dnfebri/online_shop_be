import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/entities/user.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Repository } from 'typeorm';
import { MembershipStatus, UserStatus } from 'src/enums';
import { UserMembership } from 'src/entities/user-membership.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserMembership)
    private userMembershipRepository: Repository<UserMembership>,
  ) {}
  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<User[]> {
    return await this.userRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      select: { membership: { status: true } },
      relations: {
        membership: true,
      },
    });
  }

  async findOne(fields: EntityCondition<User>): Promise<User> {
    const user = await this.userRepository.findOne({
      where: fields,
      relations: {
        membership: true,
        address: true,
      },
    });

    if (!user) throw new BadRequestException('invalid user');

    return user;
  }

  async updateStatus(status: UserStatus, id: string): Promise<User> {
    const user = await this.findOne({ id });

    Object.assign(user, { status });

    return await this.userRepository.save(user);
  }

  async updateMembership(
    status: MembershipStatus,
    note: string,
    id: string,
  ): Promise<UserMembership> {
    const { membership } = await this.findOne({ id });

    if (!membership) throw new BadRequestException('invalid membership');

    Object.assign(membership, { status, note });

    return await this.userMembershipRepository.save(membership);
  }
}
