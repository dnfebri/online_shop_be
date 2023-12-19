import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { CoinSettings } from './coin-settings.entity';
import { CoinEventType } from 'src/enums/coin.enum';

@Entity()
export class CoinEvent extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unsigned: true })
  minimum_checkout: number;

  @Column()
  banner: string;

  @Column({ type: 'enum', enum: CoinEventType })
  type: CoinEventType.CHECKOUT;

  @Column({ type: 'json', nullable: true })
  coin_level: object;

  @Column({ unsigned: true })
  margin_level: number;

  @Column({ default: false })
  isReferralOnly: boolean;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @ManyToOne(() => CoinSettings, (coinSetting) => coinSetting.coin_event, {
    onDelete: 'CASCADE',
  })
  coin_setting: CoinSettings;
}
