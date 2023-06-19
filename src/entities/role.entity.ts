import { Expose } from 'class-transformer';
import { Admin } from 'src/entities/admin.entity';
import {
  AuditTrail,
  DeletedTrail,
  EntityHelper,
} from 'src/shared/utils/entity-helper';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  JoinColumn,
} from 'typeorm';

@Entity()
export class Role extends EntityHelper {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Expose({ groups: ['admin'] })
  @Column()
  name: string;

  @Expose({ groups: ['admin'] })
  @Column('simple-json', { nullable: true })
  permission: {
    name: string;
    isActive: boolean;
  };

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @Expose({ groups: ['admin'] })
  @Column(() => DeletedTrail, { prefix: false })
  deleted_trail: DeletedTrail;

  @Expose({ groups: ['admin'] })
  @OneToMany(() => Admin, (admin) => admin.role)
  @JoinColumn()
  admin: Admin[];
}
