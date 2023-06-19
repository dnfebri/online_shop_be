import { User } from 'src/entities/user.entity';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  JoinTable,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { OrderItem } from './order-item.entity';
import { RewardStatus } from 'src/app-store/reward/status.enum';

@Entity()
export class Reward extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  level: number;

  @Column()
  referral_code: string;

  @Column()
  amount: number;

  @Column({ type: 'enum', enum: RewardStatus })
  type: RewardStatus;

  @Column({ nullable: true })
  description: string;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @ManyToOne(() => User, (user) => user.reward)
  user: User;

  @OneToOne(() => OrderItem, (orderItem) => orderItem.reward)
  @JoinTable()
  order_item: OrderItem;
}
