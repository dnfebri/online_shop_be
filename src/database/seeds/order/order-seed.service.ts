import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { User } from 'src/entities/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class OrderSeedService {
  constructor(
    @InjectRepository(Order) private repository: Repository<Order>,
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}
  private getRandomInt(min, max) {
    min = Math.ceil(min);
    max = Math.floor(max);
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  async run() {
    const countOrder = await this.repository.count();
    const users = await this.userRepository.find();
    console.log(users[0]);

    const payload: any[] = [];

    for (let i = 0; i < users.length; i++) {
      console.log('user', users[i]);
      for (let y = 1; y <= 100; y++) {
        const paymentFee = Number(`${y}000`);
        const shippingFee = Number(`${y}0000`);
        const amount = Number(`${y}20000`);
        const totalAmount = paymentFee + shippingFee + amount;
        payload.push({
          id: i != 0 ? Number(`${y}${i}${this.getRandomInt(1, 200)}`) : y,
          invoice: `LKSJF98SDFS0${y}${i}${this.getRandomInt(1, 200)}A`,
          payment_fee: paymentFee,
          shipping_fee: shippingFee,
          amount: amount,
          total_amount: totalAmount,
          status: y == 9 ? 'new' : 'completed',
          user: users[i],
        });
      }
    }
    if (!countOrder) {
      await this.repository.save(this.repository.create(payload));
    }
  }
}
