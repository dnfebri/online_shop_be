import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';
import { OrderItem } from './order-item.entity';
import { CoinStatus } from 'src/enums/coin.enum';
import { CoinMutation } from './coin-mutation.entity';
import { Order } from './order.entity';

@Entity()
export class Coin extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unsigned: true })
  amount: number;

  @Column({ type: 'enum', enum: CoinStatus })
  status: CoinStatus;

  @Column()
  level: number;

  @ManyToOne(() => User, (user) => user.coins, { nullable: false })
  user_referral: User;

  @ManyToOne(() => User, (user) => user.coins, { nullable: false })
  user: User;

  @OneToOne(() => CoinMutation, (coinMutation) => coinMutation.coin, {
    nullable: true,
  })
  @JoinColumn()
  coin_mutation: CoinMutation;

  @ManyToOne(() => OrderItem, (orderItem) => orderItem.coin, {
    nullable: true,
  })
  order_item: OrderItem;

  @ManyToOne(() => Order, (order) => order.coin, {
    nullable: true,
  })
  order: Order;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
