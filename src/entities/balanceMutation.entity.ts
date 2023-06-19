import { User } from 'src/entities/user.entity';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  ManyToOne,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BalanceStatus } from 'src/app-store/balance/status.enum';
import { Withdraw } from './withdraw.entity';

@Entity()
export class BalanceMutation extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  reference: string;

  @Column({ type: 'enum', enum: BalanceStatus })
  type: BalanceStatus;

  @Column()
  amount: number;

  @Column()
  before: number;

  @Column()
  after: number;

  @Column({ nullable: true })
  description: string;

  @Column(() => AuditTrail, { prefix: false })
  auditTrail: AuditTrail;

  @ManyToOne(() => User, (user) => user.balanceMutation)
  user: User;

  @OneToOne(() => Withdraw, (withdraw) => withdraw.balanceMutation)
  withdraw: Withdraw;
}
