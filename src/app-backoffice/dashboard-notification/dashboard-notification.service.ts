import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DashboardNotification } from 'src/entities/dashboard-notification.entity';
import { Repository } from 'typeorm';

@Injectable()
export class DashboardNotificationService {
  private db = process.env.DB_PREFIX;
  constructor(
    @InjectRepository(DashboardNotification)
    private dashboardNotificationRepository: Repository<DashboardNotification>,
  ) {}

  async getAllDashboardNotification() {
    return await this.dashboardNotificationRepository.find({
      where: {
        is_read: false,
      },
      relations: ['order', 'membership', 'membership.user'],
      select: {
        membership: { nik: true, user: { id: true } },
        order: { invoice: true },
      },
    });
  }

  async readOneNotification(id: number) {
    const query = `
    UPDATE ${this.db}.dashboard_notification
      SET is_read = true
      WHERE id = '${id}'
    `;
    return await this.dashboardNotificationRepository.query(query);
  }

  async readNotification(
    status: string,
    type: string,
  ): Promise<DashboardNotification> {
    const query = `
      UPDATE ${this.db}.dashboard_notification
      SET is_read = true
      WHERE status = '${status}'
      AND type = '${type}'
    `;

    return await this.dashboardNotificationRepository.query(query);
  }
}
