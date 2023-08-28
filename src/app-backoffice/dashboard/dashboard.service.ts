import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { Product } from 'src/entities/product.entity';
import { User } from 'src/entities/user.entity';
import { Repository } from 'typeorm';

@Injectable()
export class DashboardService {
  private db = process.env.DB_PREFIX;
  constructor(
    @InjectRepository(Order) private orderRepository: Repository<Order>,
    @InjectRepository(Product) private productRepository: Repository<Product>,
    @InjectRepository(User) private userRepository: Repository<User>,
  ) {}

  async getTotalSale() {
    return this.orderRepository
      .createQueryBuilder('order')
      .select('SUM(order.total_amount)', 'total_sales')
      .where('order.status = :status', { status: 'completed' })
      .getRawMany();
  }

  async getTotalCompleteOrder() {
    return this.orderRepository
      .createQueryBuilder('order')
      .select('COUNT(order.id)', 'total_completed_orders')
      .where('order.status = :status', { status: 'completed' })
      .getRawMany();
  }

  async getTotalPendingOrder() {
    const query = `
      SELECT 'prepare' AS status, COUNT(*) AS total
      FROM ${this.db}.order
      WHERE status = 'prepare'
      UNION ALL
      SELECT 'new' AS status, COUNT(*) AS total
      FROM ${this.db}.order
      WHERE status = 'new';
    `;

    return this.orderRepository.query(query);
  }

  async getTodayrevenue() {
    const query = `
        SELECT IFNULL(SUM(amount), 0) AS total_completed_amount
        FROM ${this.db}.order
        WHERE status = 'completed'
        AND DATE(created_at) = CURDATE();
      ;`;

    return this.orderRepository.query(query);
  }

  async getActiveCustomer() {
    return this.userRepository
      .createQueryBuilder('user')
      .select('COUNT(*) as active_customer')
      .where('user.status = :status', { status: 'active' })
      .getRawMany();
  }

  async getTotalProduct() {
    return this.productRepository
      .createQueryBuilder('product')
      .select('COUNT(*) as total_product')
      .getRawMany();
  }

  async getActiveProduct() {
    return this.productRepository
      .createQueryBuilder('product')
      .select('COUNT(*) as active_product')
      .where('product.is_active = :is_active', { is_active: 1 })
      .getRawMany();
  }
}
