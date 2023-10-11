import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserMembership } from 'src/entities/user-membership.entity';
import { User } from 'src/entities/user.entity';
import { MembershipStatus, UserStatus } from 'src/enums';
import { Repository } from 'typeorm';

@Injectable()
export class UserSeedService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserMembership)
    private userMembershipRepository: Repository<UserMembership>,
  ) {}

  async run() {
    const countUser = await this.userRepository.count();
    if (countUser == 0) {
      const usera = await this.userRepository.save(
        this.userRepository.create({
          name: 'USER A',
          email: 'user.a@example.com',
          phone: '08111111',
          password: 'secret',
          status: UserStatus.ACTIVE,
          referral_code: 'MEMBERUSERA',
          balance: 10000000,
        }),
      );
      await this.userMembershipRepository.insert({
        nik: '520203958240002',
        owner: usera.name,
        bank_name: 'Bank BCA',
        account_number: '347023890',
        ktp: '/asset/img2.jpg',
        passbook: '/asset/img1.jpg',
        status: MembershipStatus.ACTIVE,
        user: usera,
      });

      await this.userRepository.save(
        this.userRepository.create({
          name: 'USER B',
          email: 'user.b@example.com',
          phone: '08222222',
          password: 'secret',
          status: UserStatus.ACTIVE,
          referral_code: 'MEMBERUSERB',
          balance: 10000000,
          parent: { id: usera.id },
        }),
      );

      const jhonOne = await this.userRepository.save(
        this.userRepository.create({
          name: 'Jhon A',
          email: 'jhon.a@example.com',
          phone: '08333333',
          password: 'secret',
          status: UserStatus.ACTIVE,
          referral_code: 'MEMBERJHONA',
          balance: 10000000,
        }),
      );

      await this.userMembershipRepository.insert({
        nik: '520203958240003',
        owner: jhonOne.name,
        bank_name: 'Bank BCA',
        account_number: '3470238902',
        ktp: '/asset/img2.jpg',
        passbook: '/asset/img1.jpg',
        status: MembershipStatus.ACTIVE,
        user: jhonOne,
      });

      await this.userRepository.save(
        this.userRepository.create({
          name: 'Jhon B',
          email: 'jhonb.b@example.com',
          phone: '08444444',
          password: 'secret',
          status: UserStatus.ACTIVE,
          referral_code: 'MEMBERJHONB',
          balance: 10000000,
          parent: { id: jhonOne.id },
        }),
      );
      // await this.userMembershipRepository.insert({
      //   nik: '520203958240002',
      //   owner: 'Caitlin Laidley',
      //   bank_name: 'Bank BCA',
      //   account_number: '12323890',
      //   passbook: '/asset/img1.jpg',
      //   ktp: '/asset/img2.jpg',
      //   status: MembershipStatus.ACTIVE,
      //   user: userb,
      // });

      // const userc = await this.userRepository.save(
      //   this.userRepository.create({
      //     name: 'USER C',
      //     email: 'user.c@example.com',
      //     phone: '08333333',
      //     password: 'secret',
      //     status: UserStatus.ACTIVE,
      //     referral_code: 'CODEUSERC',
      //     parent: { id: userb.id },
      //   }),
      // );
      // await this.userMembershipRepository.insert({
      //   nik: '520203958240002',
      //   owner: 'Nicholas McLaughlin',
      //   bank_name: 'Bank BRI',
      //   account_number: '5673347023890',
      //   passbook: '/asset/img1.jpg',
      //   ktp: '/asset/img2.jpg',
      //   status: MembershipStatus.ACTIVE,
      //   user: userc,
      // });

      // const userd = await this.userRepository.save(
      //   this.userRepository.create({
      //     name: 'USER D',
      //     email: 'user.d@example.com',
      //     phone: '08444444',
      //     password: 'secret',
      //     status: UserStatus.ACTIVE,
      //     referral_code: 'CODEUSERD',
      //     parent: { id: userc.id },
      //   }),
      // );
      // await this.userMembershipRepository.insert({
      //   nik: '520203958240002',
      //   owner: 'Jesse Fetherstonhaugh',
      //   bank_name: 'Bank Mandiri',
      //   account_number: '847204533890',
      //   passbook: '/asset/img1.jpg',
      //   ktp: '/asset/img2.jpg',
      //   status: MembershipStatus.ACTIVE,
      //   user: userd,
      // });

      // const usere = await this.userRepository.save(
      //   this.userRepository.create({
      //     name: 'USER E',
      //     email: 'user.e@example.com',
      //     phone: '08555555',
      //     password: 'secret',
      //     status: UserStatus.ACTIVE,
      //     referral_code: 'CODEUSERE',
      //     parent: { id: userd.id },
      //   }),
      // );
      // await this.userMembershipRepository.insert({
      //   nik: '520203958240002',
      //   owner: 'Ashton Colleano',
      //   bank_name: 'Bank BRI',
      //   account_number: '3474523023890',
      //   passbook: '/asset/img1.jpg',
      //   ktp: '/asset/img2.jpg',
      //   status: MembershipStatus.ACTIVE,
      //   user: usere,
      // });

      // const userf = await this.userRepository.save(
      //   this.userRepository.create({
      //     name: 'USER F',
      //     email: 'user.f@example.com',
      //     phone: '08666666',
      //     password: 'secret',
      //     status: UserStatus.ACTIVE,
      //     referral_code: 'CODEUSERF',
      //     parent: { id: usere.id },
      //   }),
      // );
      // await this.userMembershipRepository.insert({
      //   nik: '520203958240002',
      //   owner: 'Ashton Colleano',
      //   bank_name: 'Bank BNI',
      //   account_number: '12005113',
      //   passbook: '/asset/img1.jpg',
      //   ktp: '/asset/img2.jpg',
      //   status: MembershipStatus.ACTIVE,
      //   user: userf,
      // });

      // await this.userRepository.save(
      //   this.userRepository.create({
      //     name: 'USER G 1',
      //     email: 'user.g1@example.com',
      //     phone: '08777777',
      //     password: 'secret',
      //     status: UserStatus.ACTIVE,
      //     referral_code: 'CODEUSERG1',
      //     parent: { id: userf.id },
      //   }),
      // );

      // await this.userRepository.save(
      //   this.userRepository.create({
      //     name: 'USER G 2',
      //     email: 'user.g2@example.com',
      //     phone: '08888888',
      //     password: 'secret',
      //     status: UserStatus.ACTIVE,
      //     referral_code: 'CODEUSERG2',
      //     parent: { id: userf.id },
      //   }),
      // );
    }
  }
}
