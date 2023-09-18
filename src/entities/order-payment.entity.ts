import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { PaymentStatus } from 'src/enums';
import { Expose } from 'class-transformer';
import { Payment } from './payment.entity';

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

  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.PENDING })
  status: PaymentStatus;

  @Column({ default: () => 'DATE_ADD(CURRENT_TIMESTAMP() , INTERVAL 24 HOUR)' })
  expired_at: Date;

  @Column({ type: 'json', nullable: true })
  action: object;

  @Expose({ groups: ['admin'] })
  @Column({ type: 'json', nullable: true })
  callback: object;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @OneToOne(() => Order, (order) => order.payment, { nullable: false })
  @JoinColumn()
  order: Order;

  @ManyToOne(() => Payment)
  @JoinColumn({ name: 'code', referencedColumnName: 'code' })
  payment: Payment;
}
