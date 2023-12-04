import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class UpdateFeatures extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column({ type: 'datetime', precision: 6 })
  start: Date;

  @Column({ type: 'datetime', precision: 6 })
  end: Date;

  @Column({ type: 'text' })
  messages: string;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
