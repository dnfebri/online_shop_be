import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { CoinSettings } from './coin-settings.entity';
import { CoinEventType } from 'src/enums/coin.enum';

@Entity()
export class CoinEvent extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unsigned: true, default: 0 })
  minimum_checkout: number;

  @Column({ nullable: true })
  banner?: string;

  @Column({ type: 'text', nullable: true })
  term_and_condition: string;

  @Column({ type: 'enum', enum: CoinEventType })
  type: CoinEventType;

  @Column({ type: 'json', nullable: true })
  coin_level: object;

  @Column({ unsigned: true })
  margin_level: number;

  @Column({ default: false })
  is_referral_only: boolean;

  @Column({ default: false })
  is_user_only: boolean;

  @Column({ default: false })
  is_both: boolean;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @ManyToOne(() => CoinSettings, (coinSetting) => coinSetting.coin_event, {
    onDelete: 'CASCADE',
  })
  coin_setting: CoinSettings;
}
