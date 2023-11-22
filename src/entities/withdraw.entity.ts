import { User } from 'src/entities/user.entity';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BalanceMutation } from './balance-mutation.entity';
import { WithdrawStatus, WithdrawType } from 'src/enums/withdraw.enum';
import { Expose } from 'class-transformer';
import { DashboardNotification } from './dashboard-notification.entity';

@Entity()
export class Withdraw extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: WithdrawStatus })
  status: WithdrawStatus;

  @Column()
  amount: number;

  @Column({ type: 'enum', enum: WithdrawType, default: WithdrawType.BANK })
  type: WithdrawType;

  @Column({ nullable: true })
  file: string;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @Expose({ groups: ['admin'] })
  @ManyToOne(() => User, (user) => user.withdraws, { nullable: false })
  user: User;

  @OneToMany(
    () => DashboardNotification,
    (dashBoardNotification) => dashBoardNotification.order,
    {
      nullable: true,
    },
  )
  dashboard_notification: DashboardNotification[];

  @OneToOne(
    () => BalanceMutation,
    (balanceMutation) => balanceMutation.withdraw,
  )
  @JoinColumn()
  balance_mutation: BalanceMutation;
}
