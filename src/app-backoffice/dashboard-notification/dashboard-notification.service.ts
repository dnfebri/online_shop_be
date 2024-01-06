import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DashboardNotification } from 'src/entities/dashboard-notification.entity';
import { FindManyOptions, Not, Repository } from 'typeorm';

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
        status: Not('pending'),
      },
      relations: [
        'order',
        'membership',
        'membership.user',
        'withdraw',
        'withdraw.balance_mutation',
        'redeem',
      ],
      select: {
        membership: { nik: true, user: { id: true } },
        order: { invoice: true, id: true },
        withdraw: { id: true, balance_mutation: { reference: true } },
        redeem: {
          id: true,
          reedem_code: true,
          coin_mutation: { reference: true },
          user: { id: true },
        },
      },
      order: { audit_trail: { updated_at: 'DESC' } },
    });
  }

  async getNotificationCount(): Promise<number> {
    const options: FindManyOptions<DashboardNotification> = {
      where: {
        is_read: false,
        status: Not('pending'),
      },
      order: { audit_trail: { updated_at: 'DESC' } },
    };

    return await this.dashboardNotificationRepository.count(options);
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

  async readAllNotification(): Promise<DashboardNotification> {
    const query = `
      UPDATE ${this.db}.dashboard_notification
      SET is_read = true
    `;

    return await this.dashboardNotificationRepository.query(query);
  }
}
