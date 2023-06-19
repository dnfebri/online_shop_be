import { Expose } from 'class-transformer';
import { AuditTrail, DeletedTrail } from 'src/shared/utils/entity-helper';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Notifications {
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
  auditTrail: AuditTrail;

  @Expose({ groups: ['admin'] })
  @Column(() => DeletedTrail, { prefix: false })
  deletedTrail: DeletedTrail;
}
