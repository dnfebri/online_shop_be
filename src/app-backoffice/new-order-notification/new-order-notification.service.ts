import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { NewOrderNotification } from 'src/entities/new-order-notification.entity';
import { Repository } from 'typeorm';

@Injectable()
export class NewOrderNotificationService {
  constructor(
    @InjectRepository(NewOrderNotification)
    private newOrderNotification: Repository<NewOrderNotification>,
  ) {}

  async getNewOrderNotification() {
    return await this.newOrderNotification.find({
      where: {
        is_read: false,
      },
      relations: {
        order: true,
      },
    });
  }

  async readNotification(id: number): Promise<NewOrderNotification> {
    const notification = await this.newOrderNotification.findOne({
      where: { id: id },
    });
    if (!notification) {
      throw new NotFoundException('Cant find category');
    }
    if (notification) notification.is_read = true;
    return await notification.save();
  }
}
