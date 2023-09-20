import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Address } from 'src/entities/address.entity';
import { User } from 'src/entities/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class AddressSeedService {
  constructor(
    @InjectRepository(Address)
    private repository: Repository<Address>,
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async run() {
    const user = await this.userRepository.findOne({
      where: { email: `user.a@example.com` },
    });
    const countAddress = await this.repository.count();
    const payload: any[] = [];
    payload.push({
      user: user,
      is_default: true,
      name: `Ruma`,
      receiver: `Jho`,
      phone: `081233838383`,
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
    });

    const userb = await this.userRepository.findOne({
      where: { email: `user.b@example.com` },
    });
    const countAddressb = await this.repository.count();
    const payloadb: any[] = [];
    payloadb.push({
      user: userb,
      is_default: true,
      name: `Rumah`,
      receiver: `Jhon`,
      phone: `081330129266`,
      destination: {
        lat: '-7.3346174',
        lng: '112.7479862',
        address: 'Kutisari Utara II A, Kutisari, Surabaya, Jawa Timur',
        area_id: 30029,
        city_id: 142,
        postcode: '60291',
        area_name: 'Kutisari',
        city_name: 'Surabaya',
        direction: 'qwe',
        suburb_id: 2555,
        country_id: 228,
        province_id: 11,
        suburb_name: 'Tenggilis Mejoyo',
        country_name: 'INDONESIA',
        province_name: 'Jawa Timur',
      },
    });

    const jhona = await this.userRepository.findOne({
      where: { email: `jhon.a@example.com` },
    });
    const countAddressc = await this.repository.count();
    const payloadc: any[] = [];
    payloadb.push({
      user: jhona,
      is_default: true,
      name: `Rumah`,
      receiver: `Jhon`,
      phone: `081330129266`,
      destination: {
        lat: '-7.3346174',
        lng: '112.7479862',
        address: 'Kutisari Utara II A, Kutisari, Surabaya, Jawa Timur',
        area_id: 30029,
        city_id: 142,
        postcode: '60291',
        area_name: 'Kutisari',
        city_name: 'Surabaya',
        direction: 'qwe',
        suburb_id: 2555,
        country_id: 228,
        province_id: 11,
        suburb_name: 'Tenggilis Mejoyo',
        country_name: 'INDONESIA',
        province_name: 'Jawa Timur',
      },
    });

    const jhonb = await this.userRepository.findOne({
      where: { email: `jhonb.b@example.com` },
    });
    const countAddressd = await this.repository.count();
    const payloadd: any[] = [];
    payloadb.push({
      user: jhonb,
      is_default: true,
      name: `Rumah`,
      receiver: `Jhon`,
      phone: `081330129266`,
      destination: {
        lat: '-7.3346174',
        lng: '112.7479862',
        address: 'Kutisari Utara II A, Kutisari, Surabaya, Jawa Timur',
        area_id: 30029,
        city_id: 142,
        postcode: '60291',
        area_name: 'Kutisari',
        city_name: 'Surabaya',
        direction: 'qwe',
        suburb_id: 2555,
        country_id: 228,
        province_id: 11,
        suburb_name: 'Tenggilis Mejoyo',
        country_name: 'INDONESIA',
        province_name: 'Jawa Timur',
      },
    });

    if (!countAddressd) {
      await this.repository.save(this.repository.create(payloadd));
    }

    if (!countAddressc) {
      await this.repository.save(this.repository.create(payloadc));
    }

    if (!countAddress) {
      await this.repository.save(this.repository.create(payload));
    }
    if (!countAddressb) {
      await this.repository.save(this.repository.create(payloadb));
    }
  }
}
