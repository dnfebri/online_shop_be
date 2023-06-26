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
import { BalanceMutation } from './balance-mutation.entity';
import { WithdrawStatus } from 'src/enums/withdraw.enum';
import { Expose } from 'class-transformer';

@Entity()
export class Withdraw extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: WithdrawStatus })
  status: WithdrawStatus;

  @Column()
  amount: number;

  @Column({ nullable: true })
  file: string;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @Expose({ groups: ['admin'] })
  @ManyToOne(() => User, (user) => user.withdraws, { nullable: false })
  user: User;

  @OneToOne(
    () => BalanceMutation,
    (balanceMutation) => balanceMutation.withdraw,
  )
  @JoinColumn()
  balance_mutation: BalanceMutation;
}
