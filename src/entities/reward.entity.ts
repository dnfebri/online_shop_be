import { User } from 'src/entities/user.entity';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { OrderItem } from './order-item.entity';
import { RewardStatus } from 'src/enums';
import { BalanceMutation } from './balance-mutation.entity';

@Entity()
export class Reward extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  level: number;

  @Column({ unsigned: true })
  amount: number;

  @Column({ type: 'enum', enum: RewardStatus })
  status: RewardStatus;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @ManyToOne(() => User, (user) => user.rewards, { nullable: false })
  user_referral: User;

  @ManyToOne(() => User, (user) => user.rewards, { nullable: false })
  user: User;

  @ManyToOne(() => OrderItem, (orderItem) => orderItem.reward, {
    nullable: false,
  })
  order_item: OrderItem;

  @OneToOne(
    () => BalanceMutation,
    (balanceMutation) => balanceMutation.reward,
    { nullable: true },
  )
  @JoinColumn()
  balance_mutation: BalanceMutation;
}
