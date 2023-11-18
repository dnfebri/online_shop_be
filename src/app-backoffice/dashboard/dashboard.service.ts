import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { MembershipStatus, OrderStatus, UserStatus } from 'src/enums';
import { EntityManager, Repository } from 'typeorm';

@Injectable()
export class DashboardService {
  private db = process.env.DB_PREFIX;
  constructor(
    @InjectRepository(Order) private orderRepository: Repository<Order>,
    private readonly entityManager: EntityManager,
  ) {}

  private excludedStatuses = [
    OrderStatus.NEW,
    OrderStatus.CANCELED,
    OrderStatus.COMPLAINT,
    OrderStatus.PENDING,
  ];

  async getDashboard(condition: string, date: Date[] = []) {
    const top_region = await this.getRegionSales(condition, date);
    const data = await this.getAllDashboard(condition, date);

    return {
      ...data[0],
      top_region_sales: [...top_region],
    };
  }

  async getChartData(week: number) {
    const today = new Date();
    today.setUTCHours(23, 59, 0, 0);

    const newRegisterCounts = await this.getNewRegisterCount(week, today);
    const newOrderCounts = await this.getOrderCount(week, today);
    const newMemberCounts = await this.getNewMemberCount(week, today);
    const omset = await this.getOmset(week, today);

    return {
      newRegister: newRegisterCounts,
      newOrder: newOrderCounts,
      newMember: newMemberCounts,
      omset: omset,
    };
  }

  private async getOmset(week: number, today: Date) {
    const omsets: any = [];

    for (let i = 0; i < 7; i++) {
      const startDate = new Date(today);
      startDate.setDate(today.getDate() - today.getDay() - week + i);
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 1);

      if (endDate > today) {
        omsets.push(null);
      } else {
        const omset = await this.orderRepository
          .createQueryBuilder()
          .select('COALESCE(SUM(amount), 0)', 'omset_total')
          .where(
            'created_at BETWEEN :startDate AND :endDate AND status NOT IN (:...statuses)',
            {
              startDate: startDate,
              endDate: endDate,
              statuses: this.excludedStatuses,
            },
          )
          .getRawOne();
        omsets.push(Number(omset.omset_total));
      }
    }

    return omsets;
  }

  private async getOrderCount(week: number, today: Date) {
    const orderCounts: any = [];

    for (let i = 0; i < 7; i++) {
      const startDate = new Date(today);
      startDate.setDate(today.getDate() - today.getDay() - week + i);
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 1);

      if (endDate > today) {
        orderCounts.push(null);
      } else {
        const orderCount = await this.orderRepository
          .createQueryBuilder()
          .select('COUNT(*)', 'order_count')
          .where(
            'created_at BETWEEN :startDate AND :endDate AND status NOT IN (:...statuses)',
            {
              startDate: startDate,
              endDate: endDate,
              statuses: this.excludedStatuses,
            },
          )
          .getRawOne();
        orderCounts.push(Number(orderCount.order_count));
      }
    }

    return orderCounts;
  }

  private async getNewMemberCount(week: number, today: Date) {
    const newMemberCounts: any = [];

    for (let i = 0; i < 7; i++) {
      const startDate = new Date(today);
      startDate.setDate(today.getDate() - today.getDay() - week + i);
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 1);

      if (endDate > today) {
        newMemberCounts.push(null);
      } else {
        const newMemberCount = await this.entityManager
          .createQueryBuilder()
          .select('COUNT(*)', 'newMemberCount')
          .from('user_membership', 'u')
          .where('u.updated_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
          })
          .andWhere('u.status = :status', { status: MembershipStatus.ACTIVE })
          .getRawOne();

        newMemberCounts.push(Number(newMemberCount.newMemberCount));
      }
    }

    return newMemberCounts;
  }

  private async getNewRegisterCount(week: number, today: Date) {
    const newRegisterCounts: any = [];

    for (let i = 0; i < 7; i++) {
      const startDate = new Date(today);
      startDate.setDate(today.getDate() - today.getDay() - week + i);
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + 1);

      if (endDate > today) {
        newRegisterCounts.push(null);
      } else {
        const newRegisterCount = await this.entityManager
          .createQueryBuilder()
          .select('COUNT(*)', 'newRegisterCount')
          .from('user', 'u')
          .where('u.created_at BETWEEN :startDate AND :endDate', {
            startDate,
            endDate,
          })
          .andWhere('u.status = :status', { status: UserStatus.ACTIVE })
          .getRawOne();

        newRegisterCounts.push(Number(newRegisterCount.newRegisterCount));
      }
    }

    return newRegisterCounts;
  }

  private getAllDashboard(condition: string, date: Date[] = []) {
    let day_condition_and = 'AND DATE(updated_at) = CURDATE()';
    let date_condition_and = '';

    let day_condition_order = 'AND DATE(o.updated_at) = CURDATE()';
    let date_condition_order = '';

    let day_condition_created = 'AND DATE(created_at) = CURDATE()';
    let date_condition_created = '';

    if (date.length > 0) {
      const parts = date[0].toString().split(/[/\s:]+/);
      const parts2 = date[1].toString().split(/[/\s:]+/);

      const formattedDate =
        parts[2] +
        '-' +
        parts[1] +
        '-' +
        parts[0] +
        ' ' +
        parts[3] +
        ':' +
        parts[4];

      const formattedDate2 =
        parts2[2] +
        '-' +
        parts2[1] +
        '-' +
        parts2[0] +
        ' ' +
        parts2[3] +
        ':' +
        parts2[4];

      const startDate = formattedDate + ':00.000000';
      const endDate = formattedDate2 + ':00.000000';

      date_condition_and = `AND DATE(updated_at) >= '${startDate}' AND DATE(updated_at) <= '${endDate}'`;
      day_condition_and = '';

      date_condition_order = `AND DATE(o.updated_at) >= '${startDate}' AND DATE(o.updated_at) <= '${endDate}'`;
      day_condition_order = '';

      date_condition_created = `AND DATE(created_at) >= '${startDate}' AND DATE(created_at) <= '${endDate}'`;
      day_condition_created = '';
    }

    if (condition != '') {
      if (condition === 'today') {
        day_condition_and = 'AND DATE(updated_at) = CURDATE()';
        day_condition_order = 'AND DATE(o.updated_at) = CURDATE()';
        day_condition_created = 'AND DATE(created_at) = CURDATE()';
      }
      if (condition === 'yesterday') {
        day_condition_and =
          'AND DATE(updated_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
        day_condition_order =
          'AND DATE(o.updated_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
        day_condition_created =
          'AND DATE(created_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
      }
      if (condition === 'week') {
        day_condition_and =
          'AND YEARWEEK(updated_at, 1) = YEARWEEK(CURDATE(), 1)';
        day_condition_order =
          'AND YEARWEEK(o.updated_at, 1) = YEARWEEK(CURDATE(), 1)';
        day_condition_created =
          'AND YEARWEEK(created_at, 1) = YEARWEEK(CURDATE(), 1)';
      }
    }
    const query = `
      SELECT
        (SELECT COUNT(*) FROM ${this.db}.product WHERE is_active = true) AS active_product,
        (SELECT COUNT(*) 
          FROM ${this.db}.user
          WHERE NOT EXISTS (
            SELECT 1
            FROM ${this.db}.order
            WHERE user.id = order.user_id
          )
        ) AS total_users_without_orders,
        (SELECT COUNT(*)
          FROM ${this.db}.user
          JOIN (
              SELECT user_id, MAX(created_at) AS last_order_date
              FROM ${this.db}.order
              GROUP BY user_id
          ) AS last_orders ON user.id = last_orders.user_id
          WHERE last_orders.last_order_date < CURDATE() - INTERVAL 1 MONTH) AS users_without_orders_permont,
        (SELECT COUNT(*) FROM ${this.db}.product) AS product,
        (SELECT COUNT(*) FROM ${this.db}.user_membership WHERE status = '${MembershipStatus.ACTIVE}' ${day_condition_and} ${date_condition_and}) AS total_membership,
        (SELECT COUNT(*) FROM ${this.db}.new_customer WHERE user_id IS NOT NULL ${day_condition_created} ${date_condition_created}) AS new_customer,
        (SELECT COUNT(*) FROM ${this.db}.user WHERE status = 'active' ${day_condition_created} ${date_condition_created}) AS new_register,
        (SELECT COUNT(*) FROM ${this.db}.user_membership WHERE status = 'active' ${day_condition_and} ${date_condition_and}) AS new_membership,
        (SELECT COALESCE(COUNT(DISTINCT o.user_id), 0) FROM ${this.db}.order o JOIN ${this.db}.user_membership um ON o.user_id = um.user_id WHERE o.status NOT IN('${OrderStatus.PENDING}', '${OrderStatus.CANCELED}', '${OrderStatus.COMPLAINT}') ${day_condition_order} ${date_condition_order}) AS active_membership,
        (SELECT COALESCE(COUNT(DISTINCT user_id), 0) FROM ${this.db}.order WHERE status NOT IN('${OrderStatus.PENDING}', '${OrderStatus.CANCELED}', '${OrderStatus.COMPLAINT}') ${day_condition_and} ${date_condition_and}) AS active_customer,
        (SELECT IFNULL(SUM(amount), 0) FROM ${this.db}.order WHERE status NOT IN ('${OrderStatus.CANCELED}', '${OrderStatus.COMPLAINT}', '${OrderStatus.CANCELED}', '${OrderStatus.PENDING}', '${OrderStatus.NEW}') ${day_condition_created} ${date_condition_created} ) AS revenue,
        (SELECT IFNULL(SUM(total_amount), 0) FROM ${this.db}.order WHERE status NOT IN ('${OrderStatus.CANCELED}', '${OrderStatus.COMPLAINT}', '${OrderStatus.CANCELED}', '${OrderStatus.PENDING}', '${OrderStatus.NEW}') ${day_condition_created} ${date_condition_created} ) AS sales;
    `;

    return this.entityManager.query(query);
  }

  private getRegionSales(condition: string, date: Date[] = []) {
    let day_condition = 'AND DATE(o.created_at) = CURDATE()';
    let date_condition = '';

    let startDate;
    let endDate;

    if (date.length > 0) {
      const parts = date[0].toString().split(/[/\s:]+/);
      const parts2 = date[1].toString().split(/[/\s:]+/);

      const formattedDate =
        parts[2] +
        '-' +
        parts[1] +
        '-' +
        parts[0] +
        ' ' +
        parts[3] +
        ':' +
        parts[4];

      const formattedDate2 =
        parts2[2] +
        '-' +
        parts2[1] +
        '-' +
        parts2[0] +
        ' ' +
        parts2[3] +
        ':' +
        parts2[4];

      startDate = formattedDate + ':00.000000';
      endDate = formattedDate2 + ':00.000000';
      date_condition = `AND DATE(o.created_at) >= '${startDate}' AND DATE(o.created_at) <= '${endDate}'`;
      day_condition = '';
    }

    if (condition != '') {
      if (condition === 'today')
        day_condition = 'AND DATE(o.created_at) = CURDATE()';
      if (condition === 'yesterday')
        day_condition =
          'AND DATE(o.created_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
      if (condition === 'week')
        day_condition =
          'AND YEARWEEK(o.created_at, 1) = YEARWEEK(CURDATE(), 1)';
    }

    const query = `
    SELECT JSON_EXTRACT(os.destination, '$.city_name') AS destination_city,
      COUNT(*) AS order_count
      FROM ${this.db}.order o
      JOIN order_shipping os ON o.id = os.order_id
      WHERE o.status = 'completed'
      ${day_condition}
      ${date_condition}
      GROUP BY destination_city
      ORDER BY order_count DESC;
    `;
    return this.orderRepository.query(query);
  }
}
