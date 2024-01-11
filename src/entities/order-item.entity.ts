import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Product } from './product.entity';
import { Order } from './order.entity';
import { Reward } from './reward.entity';
import { Expose } from 'class-transformer';
import { ProductVariant } from './product-variant.entity';
import { Coin } from './coin.entity';

@Entity()
export class OrderItem extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  img: string;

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

  @Expose({ groups: ['admin'] })
  @Column()
  height: number;

  @Expose({ groups: ['admin'] })
  @Column()
  length: number;

  @Expose({ groups: ['admin'] })
  @Column()
  weight: number;

  @Expose({ groups: ['admin'] })
  @Column()
  width: number;

  @Expose({ groups: ['admin'] })
  @Column({ type: 'json', nullable: true })
  reward: object;

  @Expose({ groups: ['admin'] })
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
  @JoinColumn()
  product: Product;

  @ManyToOne(() => ProductVariant, (variant) => variant.order_item, {
    onDelete: 'SET NULL',
    nullable: true,
  })
  variant: ProductVariant;

  @OneToMany(() => Reward, (reward) => reward.order_item)
  rewards: Reward;

  @OneToMany(() => Coin, (coin) => coin.order_item)
  coin: Coin;

  @OneToMany(() => Coin, (coin) => coin.order_item)
  coins: Coin[];
}
