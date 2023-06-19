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
import { BalanceType } from 'src/enums/balance.enum';
import { BalanceMutation } from './balance-mutation.entity';

@Entity()
export class Withdraw extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'enum', enum: BalanceType })
  type: BalanceType;

  @Column({ nullable: true })
  file: string;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @ManyToOne(() => User, (user) => user.withdraw)
  user: User;

  @OneToOne(
    () => BalanceMutation,
    (balanceMutation) => balanceMutation.withdraw,
  )
  @JoinTable()
  balance_mutation: BalanceMutation;
}
