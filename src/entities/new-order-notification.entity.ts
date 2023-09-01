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
export class NewOrderNotification extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  is_read: boolean;

  @OneToOne(() => Order, (order) => order.new_order_notification, {
    nullable: true,
  })
  @JoinColumn()
  order: Order;
}
