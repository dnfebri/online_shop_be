import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { User } from './user.entity';
import { CoinRewards } from './coin-rewards.entity';
import { CoinReedemStatus } from 'src/enums/coin-reedem.enum';

@Entity()
export class CoinReedems extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  reedem_code: string;

  @Column({ type: 'enum', enum: CoinReedemStatus })
  status: CoinReedemStatus;

  @ManyToOne(() => CoinRewards, (coinReward) => coinReward.coin_reedems)
  coin_reward: CoinRewards;

  @ManyToOne(() => User, (user) => user.coin_reedem)
  user: User;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
