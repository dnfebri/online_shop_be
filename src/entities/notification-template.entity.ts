import { Expose } from 'class-transformer';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class NotificationTemplate extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Expose({ groups: ['admin'] })
  @Column({ unique: true })
  key: string;

  @Expose({ groups: ['admin'] })
  @Column({ type: 'text' })
  template: string;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
