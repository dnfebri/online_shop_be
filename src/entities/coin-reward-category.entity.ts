import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { CoinRewards } from './coin-rewards.entity';

@Entity()
export class CoinRewardCategory extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(
    () => CoinRewards,
    (coinRewards) => coinRewards.coin_reward_category,
  )
  coin_rewards: CoinRewards[];

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
