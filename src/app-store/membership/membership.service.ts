import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserMembership } from 'src/entities/user-membership.entity';
// import { User } from 'src/entities/user.entity';
import { Repository } from 'typeorm';
// import { MembershipDto } from './dto/membership.dto';
// import { MembershipStatus } from 'src/enums';

@Injectable()
export class MembershipService {
  constructor(
    @InjectRepository(UserMembership)
    private membershipRepository: Repository<UserMembership>,
  ) {}

  // async create(
  //     membershipDto: MembershipDto,
  //     user: User,
  // ): Promise<UserMembership> {

  //     mebership =

  //     Object.assign(membershipDto, { status: MembershipStatus.REVIEW, user });

  //     return this.membershipRepository.save();
  // }
}
