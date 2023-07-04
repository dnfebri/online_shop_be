import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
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

  @Column()
  height: number;

  @Column()
  length: number;

  @Column()
  weight: number;

  @Column()
  width: number;

  @Column({ type: 'json', nullable: true })
  reward: object;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @ManyToOne(() => Order, (order) => order.order_items, {
    nullable: false,
  })
  order: Order;

  @ManyToOne(() => Product, (product) => product.order_item, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  product: Product;

  @OneToMany(() => Reward, (reward) => reward.order_item)
  rewards: Reward;
}
