import { Expose } from 'class-transformer';
import { Admin } from 'src/entities/admin.entity';
import { PERMISSIONS } from 'src/enums';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  JoinColumn,
} from 'typeorm';

@Entity()
export class AdminRole extends EntityHelper {
  @Expose({ groups: ['admin'] })
  @PrimaryGeneratedColumn()
  id: number;

  @Expose({ groups: ['me', 'admin'] })
  @Column()
  name: string;

  @Expose({ groups: ['me', 'admin'] })
  @Column('simple-array', { nullable: true })
  permissions: PERMISSIONS[];

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @Expose({ groups: ['admin'] })
  @OneToMany(() => Admin, (admin) => admin.role)
  @JoinColumn()
  admins: Admin[];
}
