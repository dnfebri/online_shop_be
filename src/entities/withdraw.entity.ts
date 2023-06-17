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
import { BalanceStatus } from 'src/app-store/balance/status.enum';
import { BalanceMutation } from './balanceMutation.entity';

@Entity()
export class Withdraw extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: BalanceStatus })
  type: BalanceStatus;

  @Column({ nullable: true })
  file: string;

  @Column(() => AuditTrail, { prefix: false })
  auditTrail: AuditTrail;

  @ManyToOne(() => User, (user) => user.withdraw)
  user: User;

  @OneToOne(
    () => BalanceMutation,
    (balanceMutation) => balanceMutation.withdraw,
  )
  @JoinTable()
  balanceMutation: BalanceMutation;
}
