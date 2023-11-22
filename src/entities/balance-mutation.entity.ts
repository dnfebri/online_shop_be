import { User } from 'src/entities/user.entity';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Withdraw } from './withdraw.entity';
import { BalanceName, BalanceType } from 'src/enums';
import { Reward } from './reward.entity';

@Entity()
export class BalanceMutation extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  reference: string;

  @Column({ type: 'enum', enum: BalanceType })
  type: BalanceType;

  @Column({
    type: 'enum',
    enum: BalanceName,
    default: BalanceName.COMITION_BALANCE,
  })
  name: BalanceName;

  @Column({ type: 'int', default: 0, unsigned: true })
  amount: number;

  @Column({ type: 'int', default: 0, unsigned: true })
  before: number;

  @Column({ type: 'int', default: 0, unsigned: true })
  after: number;

  @Column({ nullable: true })
  description: string;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @ManyToOne(() => User, (user) => user.balance_mutation, { nullable: false })
  user: User;

  @OneToOne(() => Withdraw, (withdraw) => withdraw.balance_mutation)
  withdraw: Withdraw;

  @OneToOne(() => Reward, (reward) => reward.balance_mutation, {
    nullable: true,
  })
  reward: Reward;
}
