import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Order } from './order.entity';

@Entity()
export class OrderShipping extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, nullable: true })
  reference_id: string;

  @Column({ default: false })
  cod: boolean;

  @Column({ nullable: true })
  amount: number;

  @Column()
  use_insurance: boolean;

  @Column({ nullable: true })
  insurance_amount: boolean;

  @Column({ type: 'json', nullable: true })
  payload: object;

  @Column({ type: 'json', nullable: true })
  tracking_logs: object;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @OneToOne(() => Order, (order) => order.shipping, { nullable: false })
  @JoinColumn()
  order: Order;
}
