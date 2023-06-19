import { User } from 'src/entities/user.entity';
import {
  AuditTrail,
  DeletedTrail,
  EntityHelper,
} from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Payment } from './payment.entity';
import { Shipping } from './shipping.entity';
import { OrderItem } from './order-item.entity';
import { OrderLog } from './order-log.entity';
import { OrderStatus } from 'src/enums';

@Entity()
export class Order extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  invoice: string;

  @Column()
  payment_fee: number;

  @Column()
  shipping_fee: number;

  @Column()
  amount: number;

  @Column()
  total_amount: number;

  @Column({ type: 'enum', enum: OrderStatus, default: OrderStatus.NEW })
  status: OrderStatus;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @Column(() => DeletedTrail, { prefix: false })
  deleted_trail: DeletedTrail;

  @OneToOne(() => Payment, (payment) => payment.order, {
    nullable: true,
  })
  payment: Payment;

  @OneToOne(() => Shipping, (shipping) => shipping.order, {
    nullable: true,
  })
  shipping: Shipping;

  @ManyToOne(() => User, (user) => user.order)
  user: User;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.order)
  order_item: OrderItem[];

  @OneToMany(() => OrderLog, (orderLog) => orderLog.order)
  order_log: OrderLog[];
}
