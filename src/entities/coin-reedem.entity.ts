import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import { User } from './user.entity';
import { CoinRewards } from './coin-rewards.entity';
import { CoinReedemStatus } from 'src/enums/coin-reedem.enum';
import { CoinMutation } from './coin-mutation.entity';
import { DashboardNotification } from './dashboard-notification.entity';

@Entity()
export class CoinReedems extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  reedem_code: string;

  @Column({ type: 'enum', enum: CoinReedemStatus })
  status: CoinReedemStatus;

  @ManyToOne(() => CoinRewards, (coinReward) => coinReward.coin_reedems, {
    onDelete: 'CASCADE',
  })
  coin_reward: CoinRewards;

  @ManyToOne(() => User, (user) => user.coin_reedem)
  user: User;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @OneToOne(() => CoinMutation, (coinMutation) => coinMutation.coin_reedem)
  @JoinColumn()
  coin_mutation: CoinMutation;

  @OneToMany(
    () => DashboardNotification,
    (dashBoardNotification) => dashBoardNotification.redeem,
    {
      nullable: true,
    },
  )
  dashboard_notification: DashboardNotification[];

  @Column({ nullable: true })
  file: string;
}
