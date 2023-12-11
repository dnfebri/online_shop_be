import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class WidgetTopAffiliate extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  banner: string;

  @Column({ type: 'text', nullable: true })
  term_and_condition: string;

  @Column()
  season: number;

  @Column({ default: 20 })
  margin_level_comition: number;

  @Column('json')
  reward: any[];

  @Column({ type: 'datetime', precision: 6 })
  start: Date;

  @Column({ type: 'datetime', precision: 6 })
  end: Date;

  @Column('json', { nullable: true })
  top_ten: string[];

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
