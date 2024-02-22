import { Expose } from 'class-transformer';
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Admin } from './admin.entity';
import { ACTION_TYPE } from 'src/enums/log.enum';

@Entity()
export class AdminActivity extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  @Expose({ groups: ['admin'] })
  action: string;

  @Column()
  @Expose({ groups: ['admin'] })
  action_type: ACTION_TYPE;

  @Column('json', { nullable: true })
  @Expose({ groups: ['admin'] })
  meta: object;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @ManyToOne(() => Admin, (entity) => entity.activities, {
    nullable: false,
    eager: false,
  })
  admin: Admin;
}
