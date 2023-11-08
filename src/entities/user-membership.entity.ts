import { User } from 'src/entities/user.entity';
import { MembershipStatus } from 'src/enums';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { DashboardNotification } from './dashboard-notification.entity';

@Entity()
export class UserMembership extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  nik: string;

  @Column({ nullable: true })
  ktp: string;

  @Column()
  bank_name: string;

  @Column()
  owner: string;

  @Column({ unique: true })
  account_number: string;

  @Column({ nullable: true })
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

  @OneToMany(
    () => DashboardNotification,
    (dashBoardNotification) => dashBoardNotification.order,
    {
      nullable: true,
    },
  )
  dashboard_notification: DashboardNotification[];
}
