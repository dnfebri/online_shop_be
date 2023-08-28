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
    for (let i = 1; i <= 3; i++) {
      payload.push({
        id: i,
        user: user,
        is_default: i == 1 ? true : false,
        name: `Rumah${i}`,
        receiver: `Jhon${i}`,
        phone: `08122121${i}`,
        // area_id: 471 + i,
        address: `Jalan Kenangan no. ${i}`,
        direction: `Dekat Pijat ++`,
        lat: `-6.219568${i}`,
        lng: `106.832587${i}`,
      });
    }
    if (!countAddress) {
      await this.repository.save(this.repository.create(payload));
    }
  }
}
