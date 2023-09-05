import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  JoinColumn,
  ManyToOne,
} from 'typeorm';
import { Order } from './order.entity';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Expose } from 'class-transformer';

@Entity()
export class DashboardNotification extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  is_read: boolean;

  @Column()
  type: string;

  @Column()
  status: string;

  @ManyToOne(() => Order, (order) => order.dashboard_notification, {
    nullable: true,
  })
  @JoinColumn()
  order: Order;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
