import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { Order } from './order.entity';
import { EntityHelper } from 'src/shared/utils/entity-helper';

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

  @OneToOne(() => Order, (order) => order.dashboard_notification, {
    nullable: true,
  })
  @JoinColumn()
  order: Order;
}
