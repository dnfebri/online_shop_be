import { User } from 'src/entities/user.entity';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { OrderPayment } from './order-payment.entity';
import { OrderShipping } from './order-shipping.entity';
import { OrderItem } from './order-item.entity';
import { OrderLog } from './order-log.entity';
import { OrderStatus } from 'src/enums';
import { DashboardNotification } from './dashboard-notification.entity';
import { Coin } from './coin.entity';

@Entity()
export class Order extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  invoice: string;

  @Column({ unsigned: true })
  payment_fee: number;

  @Column({ unsigned: true })
  shipping_fee: number;

  @Column({ unsigned: true })
  amount: number;

  @Column({ unsigned: true })
  total_amount: number;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.NEW })
  status: OrderStatus;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @OneToOne(() => OrderPayment, (payment) => payment.order, { nullable: true })
  payment: OrderPayment;

  @OneToOne(() => OrderShipping, (shipping) => shipping.order, {
    nullable: true,
  })
  shipping: OrderShipping;

  @ManyToOne(() => User, (user) => user.orders, { nullable: false })
  user: User;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.order, {
    nullable: true,
  })
  order_items: OrderItem[];

  @OneToMany(() => Coin, (coin) => coin.order)
  coin: Coin;

  @OneToMany(() => OrderLog, (orderLog) => orderLog.order, { nullable: true })
  order_logs: OrderLog[];

  @OneToMany(
    () => DashboardNotification,
    (dashBoardNotification) => dashBoardNotification.order,
    {
      nullable: true,
    },
  )
  dashboard_notification: DashboardNotification[];
}
