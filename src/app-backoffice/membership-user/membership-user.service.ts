import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateMembershipDto } from 'src/app-store/membership/dto/create-membership.dto';
import { UserMembership } from 'src/entities/user-membership.entity';
import { User } from 'src/entities/user.entity';
import { MembershipStatus } from 'src/enums';
import { Repository } from 'typeorm';

@Injectable()
export class MembershipUserService {
  constructor(
    @InjectRepository(UserMembership)
    private membershipRepository: Repository<UserMembership>,
  ) {}

  async create(
    createMembershipDto: CreateMembershipDto,
    user: User,
  ): Promise<UserMembership> {
    // const membership = await this.membershipRepository.findOne({
    //   where: { user: { id: user.id } },
    // });

    const duplicateFind = await this.membershipRepository
      .createQueryBuilder('user_membership')
      .where('user_membership.nik = :nik', { nik: createMembershipDto.nik })
      .orWhere('user_membership.account_number = :account_number', {
        account_number: createMembershipDto.account_number,
      })
      .getOne();

    if (duplicateFind) {
      throw new BadRequestException(
        'NIK atau Nomor Rekening telah di gunakan.',
      );
    }

    // if (membership) {
    //   throw new BadRequestException('you have sent data before');
    // }
    // const ktpPath = await this.fileService.upload(
    //   createMembershipDto.ktp,
    //   'membership/' + user.id,
    // );
    // const passbookPath = await this.fileService.upload(
    //   createMembershipDto.passbook,
    //   'membership/' + user.id,
    // );
    const payload = Object.assign(createMembershipDto, {
      status: MembershipStatus.ACTIVE,
      // ktp: ktpPath.key,
      // passbook: passbookPath.key,
      user,
    });

    const res = await this.membershipRepository.save(
      this.membershipRepository.create(payload),
    );

    return res;
  }
}
