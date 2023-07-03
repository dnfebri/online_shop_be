import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserMembership } from 'src/entities/user-membership.entity';
import { Repository } from 'typeorm';
import { User } from 'src/entities/user.entity';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { MembershipStatus } from 'src/enums';
import { FileService } from 'src/core/file/file.service';

@Injectable()
export class MembershipService {
  constructor(
    @InjectRepository(UserMembership)
    private membershipRepository: Repository<UserMembership>,
    private fileService: FileService,
  ) {}

  async create(
    createMembershipDto: CreateMembershipDto,
    user: User,
  ): Promise<UserMembership> {
    const ktpPath = await this.fileService.upload(
      createMembershipDto.ktp,
      user.id,
    );
    const passbookPath = await this.fileService.upload(
      createMembershipDto.passbook,
      user.id,
    );
    const payload = Object.assign(createMembershipDto, {
      status: MembershipStatus.REVIEW,
      ktp: ktpPath.key,
      passbook: passbookPath.key,
      user,
    });

    return await this.membershipRepository.save(
      this.membershipRepository.create(payload),
    );
  }

  async getCurrentMembership(userId: string) {
    return await this.membershipRepository.findOne({
      where: {
        user: {
          id: userId,
        },
      },
    });
  }
}
