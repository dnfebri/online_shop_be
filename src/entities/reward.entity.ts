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

@Entity()
export class Reward extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  level: number;

  @Column()
  referral_code: string;

  @Column({ unsigned: true })
  amount: number;

  @Column({ type: 'enum', enum: RewardStatus })
  status: RewardStatus;

  @Column({ nullable: true })
  description: string;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @ManyToOne(() => User, (user) => user.rewards, { nullable: false })
  user: User;

  @OneToOne(() => OrderItem, (orderItem) => orderItem.reward, {
    nullable: false,
  })
  @JoinColumn()
  order_item: OrderItem;
}
