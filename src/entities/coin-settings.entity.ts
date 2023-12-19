import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { CoinRewards } from './coin-rewards.entity';
import { CoinEvent } from './coin-event.entity';

@Entity()
export class CoinSettings extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text', nullable: true })
  term_and_condition: string;

  @Column({ default: 2 })
  margin_level: number;

  @Column()
  isCheckoutCalculation: boolean;

  @Column()
  isBundlingCalculate: boolean;

  @Column()
  isReferralOnly: boolean;

  @Column({ type: 'datetime', precision: 6 })
  expired_at: Date;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @OneToMany(() => CoinRewards, (coinReward) => coinReward.coin_setting, {
    nullable: true,
  })
  coin_rewards: CoinRewards[];

  @OneToMany(() => CoinEvent, (coinEvent) => coinEvent.coin_setting, {
    nullable: true,
  })
  coin_event: CoinEvent[];
}
