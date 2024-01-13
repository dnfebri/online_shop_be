import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
// import { CoinRewards } from './coin-rewards.entity';
import { CoinEvent } from './coin-event.entity';

@Entity()
export class CoinSettings extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'text', nullable: true })
  term_and_condition: string;

  // @Column({ default: 2 })
  // margin_level: number;

  @Column()
  is_checkout_calculate: boolean;

  @Column()
  is_bundling_calculate: boolean;

  @Column()
  is_item_calculate: boolean;

  // @Column()
  // is_referral_only: boolean;

  // @Column()
  // is_user_only: boolean;

  // @Column()
  // is_both: boolean;

  @Column({ default: false })
  is_active: boolean;

  @Column({ type: 'datetime', precision: 6 })
  expired_at: Date;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  // @OneToMany(() => CoinRewards, (coinReward) => coinReward.coin_setting, {
  //   onDelete: 'CASCADE',
  //   nullable: true,
  // })
  // coin_rewards: CoinRewards[];

  @OneToMany(() => CoinEvent, (coinEvent) => coinEvent.coin_setting, {
    nullable: true,
  })
  coin_event: CoinEvent[];
}
