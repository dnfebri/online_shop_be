import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Address } from 'src/entities/address.entity';
import { UserMembership } from 'src/entities/user-membership.entity';
import { User } from 'src/entities/user.entity';
import { MembershipStatus, UserStatus } from 'src/enums';
import { randomUser } from 'src/shared/constants/random-names.constant';
import { generateRandomNumberWithLeadingZeros } from 'src/shared/utils/generate3number.helper';
import { Repository } from 'typeorm';

@Injectable()
export class UserSeedService {
  private parentUser: User[];
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(UserMembership)
    private userMembershipRepository: Repository<UserMembership>,
    @InjectRepository(Address)
    private addressRepository: Repository<Address>,
  ) {
    this.parentUser = [];
  }
  private async createdata(name: string, indexs: string[], parentId?: string) {
    const phoneNumber =
      `08111` + indexs.join('') + generateRandomNumberWithLeadingZeros(1, 999);
    const user = await this.userRepository.save(
      this.userRepository.create({
        name: name,
        phone: phoneNumber,
        password: '123123123',
        status: UserStatus.ACTIVE,
        referral_code:
          `${name.split(' ').join('').toUpperCase()}` + indexs.join(''),
        order_balance: 10000000,
        parent: parentId ? { id: parentId } : undefined,
      }),
    );

    await this.userMembershipRepository.save(
      this.userMembershipRepository.create({
        nik:
          generateRandomNumberWithLeadingZeros(1, 999) +
          '52020' +
          indexs[0] +
          generateRandomNumberWithLeadingZeros(1, 999) +
          '39400' +
          indexs.join(''),
        owner: name.toUpperCase(),
        bank_name: 'Bank BCA',
        account_number:
          '347023' +
          generateRandomNumberWithLeadingZeros(1, 999) +
          generateRandomNumberWithLeadingZeros(1, 999) +
          indexs.join(''),
        ktp: '/asset/img2.jpg',
        passbook: '/asset/img1.jpg',
        status: MembershipStatus.ACTIVE,
        user: user,
      }),
    );

    await this.addressRepository.save(
      this.addressRepository.create({
        user: user,
        is_default: true,
        name: `Ruma`,
        receiver: `Jho`,
        phone: phoneNumber,
        destination: {
          lat: '-7.2772555',
          lng: '112.8090616',
          address:
            'Taman Mutiara Pakuwon City, Jalan Kejawanputih Mutiara Tengah, Kejawaan Putih Tamba, Surabaya, Jawa Timur',
          area_id: 30170,
          city_id: 142,
          postcode: '60112',
          area_name: 'Kejawen Putih Tambak',
          city_name: 'Surabaya',
          direction: 'asadf',
          suburb_id: 2585,
          country_id: 228,
          province_id: 11,
          suburb_name: 'Mulyorejo',
          country_name: 'INDONESIA',
          province_name: 'Jawa Timur',
        },
      }),
    );
    return user;
  }

  async run() {
    const countUser = await this.userRepository.count();
    if (countUser == 0) {
      await Promise.all(
        randomUser.map(async (randomNames, x) => {
          await Promise.all(
            randomNames.map(async (data, y) => {
              const user = await this.createdata(data.name, [
                String(x),
                String(y),
              ]);
              this.parentUser.push(user);
            }),
          );
        }),
      );

      await Promise.all(
        randomUser.map((randomNames) => {
          randomNames.map(async (data) => {
            if (data.parent != null) {
              const user = this.parentUser.filter(
                (userFilter) => userFilter.name === data.name,
              );
              const parent = this.parentUser.filter(
                (parentFilter) => parentFilter.name === data.parent,
              );

              await this.userRepository.update(
                { id: user[0].id },
                { parent: { id: parent[0].id } },
              );
            }
          });
        }),
      );
    }
  }
}
