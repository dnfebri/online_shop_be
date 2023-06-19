import { Expose } from 'class-transformer';
import {
  AuditTrail,
  DeletedTrail,
  EntityHelper,
} from 'src/shared/utils/entity-helper';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class NotificationTemplate extends EntityHelper {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Expose({ groups: ['admin'] })
  @Column()
  key: string;

  @Expose({ groups: ['admin'] })
  @Column()
  template: string;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @Expose({ groups: ['admin'] })
  @Column(() => DeletedTrail, { prefix: false })
  deleted_trail: DeletedTrail;
}
