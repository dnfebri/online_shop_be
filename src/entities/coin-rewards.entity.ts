import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from 'typeorm';
// import { CoinSettings } from './coin-settings.entity';
import { CoinRewardCategory } from './coin-reward-category.entity';
import { CoinReedems } from './coin-reedem.entity';

@Entity()
export class CoinRewards extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  thumbnail: string;

  @Column()
  banner: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  term_and_condition: string;

  @Column({ unsigned: true })
  minimum_coin: number;

  @Column({ unsigned: true })
  item_remaining: number;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'datetime', precision: 6, nullable: true })
  expired_at: Date;

  @Column({ default: false })
  is_active: boolean;

  // @ManyToOne(() => CoinSettings, (entity) => entity.coin_rewards, {
  //   onDelete: 'CASCADE',
  // })
  // coin_setting: CoinSettings;

  @ManyToOne(
    () => CoinRewardCategory,
    (coinRewardCategory) => coinRewardCategory.coin_rewards,
    {
      nullable: false,
    },
  )
  coin_reward_category: CoinRewardCategory;

  @OneToMany(() => CoinReedems, (coinReedem) => coinReedem.coin_reward)
  coin_reedems: CoinReedems[];

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
