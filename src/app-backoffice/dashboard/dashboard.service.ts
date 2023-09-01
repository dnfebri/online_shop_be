import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { Product } from 'src/entities/product.entity';
import { UserMembership } from 'src/entities/user-membership.entity';
import { User } from 'src/entities/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class DashboardService {
  private db = process.env.DB_PREFIX;
  constructor(
    @InjectRepository(Order) private orderRepository: Repository<Order>,
    @InjectRepository(Product) private productRepository: Repository<Product>,
    @InjectRepository(User) private userRepository: Repository<User>,
    @InjectRepository(UserMembership)
    private membershipRepository: Repository<UserMembership>,
  ) {}

  async getDashboard(condition: string, date: Date[] = []) {
    const total_sales = await this.getTotalSale(condition, date);
    const total_revenue = await this.getTodayrevenue(condition, date);
    const active_customer = await this.getActiveCustomer(condition, date);
    const active_membership = await this.getActiveMembership(condition, date);
    const total_product = await this.getTotalProduct(condition, date);
    const active_product = await this.getActiveProduct(condition, date);
    const top_region = await this.getRegionSales(condition, date);
    const new_membership = await this.getNewMembership(condition, date);

    return {
      ...total_sales[0],
      ...total_revenue[0],
      ...active_customer[0],
      ...active_membership[0],
      ...total_product[0],
      ...active_product[0],
      ...new_membership[0],
      top_region_sales: [...top_region],
    };
  }

  private getTotalSale(condition: string, date: Date[] = []) {
    let day_condition = 'AND DATE(updated_at) = CURDATE()';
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
      date_condition = `AND DATE(updated_at) >= '${startDate}' AND DATE(updated_at) <= '${endDate}'`;
      day_condition = '';
    }

    if (condition != '') {
      if (condition === 'today')
        day_condition = 'AND DATE(updated_at) = CURDATE()';
      if (condition === 'yesterday')
        day_condition =
          'AND DATE(updated_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
      if (condition === 'week')
        day_condition = 'AND YEARWEEK(updated_at, 1) = YEARWEEK(CURDATE(), 1)';
    }

    const query = `
     SELECT IFNULL(SUM(total_amount), 0) AS sales
        FROM ${this.db}.order
        WHERE status = 'completed'
        ${day_condition}
        ${date_condition};
    `;

    return this.orderRepository.query(query);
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

  private getTodayrevenue(condition: string, date: Date[] = []) {
    let day_condition = 'AND DATE(updated_at) = CURDATE()';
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
        day_condition = 'AND DATE(updated_at) = CURDATE()';
      if (condition === 'yesterday')
        day_condition =
          'AND DATE(updated_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
      if (condition === 'week')
        day_condition = 'AND YEARWEEK(updated_at, 1) = YEARWEEK(CURDATE(), 1)';
    }

    const query = `
        SELECT IFNULL(SUM(amount), 0) AS revenue
        FROM ${this.db}.order
        WHERE status = 'completed'
        ${day_condition}
        ${date_condition}
        ;`;

    return this.orderRepository.query(query);
  }

  private getActiveCustomer(condition: string, date: Date[] = []) {
    let day_condition = 'AND DATE(updated_at) = CURDATE()';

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
        day_condition = 'AND DATE(updated_at) = CURDATE()';
      if (condition === 'yesterday')
        day_condition =
          'AND DATE(updated_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
      if (condition === 'week')
        day_condition = 'AND YEARWEEK(updated_at, 1) = YEARWEEK(CURDATE(), 1)';
    }

    const query = `
       SELECT COALESCE(COUNT(DISTINCT user_id), 0) AS active_customer
        FROM ${this.db}.order
        WHERE status = 'completed'
        ${day_condition}
        ${date_condition};`;
    return this.orderRepository.query(query);
  }

  private getActiveMembership(condition: string, date: Date[] = []) {
    let day_condition = 'AND DATE(o.updated_at) = CURDATE()';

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
        day_condition = 'AND DATE(o.updated_at) = CURDATE()';
      if (condition === 'yesterday')
        day_condition =
          'AND DATE(o.updated_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
      if (condition === 'week')
        day_condition =
          'AND YEARWEEK(o.updated_at, 1) = YEARWEEK(CURDATE(), 1)';
    }

    const query = `
      SELECT COALESCE(COUNT(DISTINCT o.user_id), 0) AS active_membership
      FROM ${this.db}.order o
      JOIN ${this.db}.user_membership um ON o.user_id = um.user_id
      WHERE o.status = 'completed'
      ${day_condition}
      ${date_condition};
    `;
    return this.orderRepository.query(query);
  }

  private getNewMembership(condition: string, date: Date[]) {
    let day_condition = 'AND DATE(updated_at) = CURDATE()';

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
        day_condition = 'AND DATE(updated_at) = CURDATE()';
      if (condition === 'yesterday')
        day_condition =
          'AND DATE(updated_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
      if (condition === 'week')
        day_condition = 'AND YEARWEEK(updated_at, 1) = YEARWEEK(CURDATE(), 1)';
    }
    const query = `
      SELECT COUNT(*) AS new_membership 
      FROM ${this.db}.user_membership
      WHERE status = 'active'
      ${day_condition}
      ${date_condition}
    `;

    return this.membershipRepository.query(query);
  }

  private getTotalProduct(condition: string, date: Date[] = []) {
    let day_condition = 'WHERE DATE(updated_at) = CURDATE()';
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
      date_condition = `WHERE DATE(created_at) >= '${startDate}' WHERE DATE(created_at) <= '${endDate}'`;
      day_condition = '';
    }

    if (condition != '') {
      if (condition === 'today')
        day_condition = 'WHERE DATE(updated_at) = CURDATE()';
      if (condition === 'yesterday')
        day_condition =
          'WHERE DATE(updated_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
      if (condition === 'week')
        day_condition =
          'WHERE YEARWEEK(updated_at, 1) = YEARWEEK(CURDATE(), 1)';
    }

    const query = `
      SELECT COUNT(*) as product FROM ${this.db}.product ${day_condition} ${date_condition}
    `;
    return this.orderRepository.query(query);
  }

  private getActiveProduct(condition: string, date: Date[] = []) {
    let day_condition = 'AND DATE(updated_at) = CURDATE()';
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
      date_condition = `AND DATE(created_at) >= '${startDate}' AND DATE(created_at) <= '${endDate}'`;
      day_condition = '';
    }

    if (condition != '') {
      if (condition === 'today')
        day_condition = 'AND DATE(updated_at) = CURDATE()';
      if (condition === 'yesterday')
        day_condition =
          'AND DATE(updated_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
      if (condition === 'week')
        day_condition = 'AND YEARWEEK(updated_at, 1) = YEARWEEK(CURDATE(), 1)';
    }

    const query = `
      SELECT COUNT(*) as active_product FROM ${this.db}.product WHERE is_active = true ${day_condition} ${date_condition}
    `;
    return this.productRepository.query(query);
  }
}
