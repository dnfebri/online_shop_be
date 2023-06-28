import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserMembership } from 'src/entities/user-membership.entity';
import { Repository } from 'typeorm';
import { User } from 'src/entities/user.entity';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { MembershipStatus } from 'src/enums';

@Injectable()
export class MembershipService {
  constructor(
    @InjectRepository(UserMembership)
    private membershipRepository: Repository<UserMembership>,
  ) {}

  async create(
    createMembershipDto: CreateMembershipDto,
    user: User,
  ): Promise<UserMembership> {
    Object.assign(createMembershipDto, {
      status: MembershipStatus.REVIEW,
      user,
    });

    return this.membershipRepository.save(createMembershipDto);
  }
}
