import { ACTION_TYPE } from 'src/enums/log.enum';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class AdminLog extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  role: string;

  @Column()
  action: string;

  @Column('json', { nullable: true })
  old: JSON;

  @Column('json', { nullable: true })
  new: JSON;

  @Column()
  action_type: ACTION_TYPE;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
