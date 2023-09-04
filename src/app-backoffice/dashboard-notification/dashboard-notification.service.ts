import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DashboardNotification } from 'src/entities/dashboard-notification.entity';
import { Repository } from 'typeorm';

@Injectable()
export class DashboardNotificationService {
  constructor(
    @InjectRepository(DashboardNotification)
    private newOrderNotification: Repository<DashboardNotification>,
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

  async readNotification(id: number): Promise<DashboardNotification> {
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
