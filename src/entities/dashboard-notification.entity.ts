import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Order } from './order.entity';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Expose } from 'class-transformer';
import { UserMembership } from './user-membership.entity';
import { Withdraw } from './withdraw.entity';

@Entity()
export class DashboardNotification extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  is_read: boolean;

  @Column()
  type: string;

  @Column()
  status: string;

  @ManyToOne(() => Order, (order) => order.dashboard_notification, {
    nullable: true,
  })
  order: Order;

  @ManyToOne(
    () => UserMembership,
    (userMembership) => userMembership.dashboard_notification,
    {
      nullable: true,
    },
  )
  membership: UserMembership;

  @ManyToOne(() => Withdraw, (withdraw) => withdraw.dashboard_notification, {
    nullable: true,
  })
  withdraw: Withdraw;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
