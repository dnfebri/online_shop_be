import { User } from 'src/entities/user.entity';
import { MembershipStatus } from 'src/enums';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity()
export class UserMembership extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nik: string;

  @Column()
  ktp: string;

  @Column()
  bank_name: string;

  @Column()
  owner: string;

  @Column()
  account_number: string;

  @Column()
  passbook: string;

  @Column({ type: 'enum', enum: MembershipStatus })
  status: MembershipStatus;

  @Column({ nullable: true })
  note: string;

  @OneToOne(() => User, (user) => user.membership, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn()
  user: User;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
