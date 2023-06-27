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
  waybill: string;

  @Column()
  receiver: string;

  @Column()
  phone: string;

  @Column({ type: 'json', nullable: true })
  courier: string;

  @Column({ type: 'json', nullable: true })
  origin: string;

  @Column({ type: 'json', nullable: true })
  destination: string;

  @Column({ type: 'json', nullable: true })
  logs: string;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @OneToOne(() => Order, (order) => order.shipping, { nullable: false })
  @JoinColumn()
  order: Order;
}
