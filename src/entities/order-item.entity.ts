import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Product } from './product.entity';
import { Order } from './order.entity';
import { Reward } from './reward.entity';

@Entity()
export class OrderItem extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ unsigned: true })
  price: number;

  @Column({ unsigned: true })
  qty: number;

  @Column({ unsigned: true })
  amount: number;

  @Column({ nullable: true })
  note: string;

  @Column({ type: 'json', nullable: true })
  product_info: {
    imgs: object;
    category: string;
    description: string;
    rewards: object;
  };

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @ManyToOne(() => Order, (order) => order.order_item, {
    nullable: false,
  })
  order: Order;

  @ManyToOne(() => Product, (product) => product.order_item, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  product: Product;

  @OneToOne(() => Reward, (reward) => reward.user)
  reward: Reward[];
}
