import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { PaymentStatus } from 'src/enums';

@Entity()
export class OrderPayment extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  provider: string;

  @Column()
  code: string;

  @Column({ unsigned: true })
  fee: number;

  @Column({ unsigned: true })
  order_amount: number;

  @Column({ unsigned: true })
  total_amount: number;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.PENDING })
  status: PaymentStatus;

  @Column({ default: () => 'DATE_ADD(CURRENT_TIMESTAMP() , INTERVAL 24 HOUR)' })
  expired_at: Date;

  @Column({ type: 'json', nullable: true })
  response: object;

  @Column({ type: 'json', nullable: true })
  callback: object;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @OneToOne(() => Order, (order) => order.payment, { nullable: false })
  @JoinColumn()
  order: Order;
}
