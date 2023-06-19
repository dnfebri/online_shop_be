import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { PaymentStatus } from 'src/app-store/payment/status.enum';

@Entity()
export class Payment extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  provider: string;

  @Column()
  code: string;

  @Column()
  fee: number;

  @Column()
  order_amount: number;

  @Column()
  total_amount: number;

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.PENDING })
  status: PaymentStatus;

  @Column()
  expired_at: Date;

  @Column({ type: 'json', nullable: true })
  response: null;

  @Column({ type: 'json', nullable: true })
  callback: null;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @OneToOne(() => Order, (order) => order.payment)
  @JoinColumn()
  order: Order;
}
