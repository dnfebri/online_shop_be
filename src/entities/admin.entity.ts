import { Exclude, Expose } from 'class-transformer';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  BeforeInsert,
  BeforeUpdate,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from 'typeorm';
import {
  AuditTrail,
  DeletedTrail,
  EntityHelper,
} from 'src/shared/utils/entity-helper';
import { AdminRole } from './admin-role.entity';
import { AdminActivity } from './admin-activity.entity';
import { make } from 'src/shared/utils/hash';

@Entity()
export class Admin extends EntityHelper {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ nullable: true })
  avatar?: string;

  @Column()
  @Expose({ groups: ['admin', 'me'] })
  name: string;

  @Column({ unique: true })
  @Expose({ groups: ['admin', 'me'] })
  email: string;

  @Column()
  @Exclude({ toPlainOnly: true })
  password: string;

  @Exclude({ toPlainOnly: true })
  public previousPassword: string;

  @BeforeInsert()
  @BeforeUpdate()
  setPassword() {
    if (this.previousPassword !== this.password && this.password) {
      this.password = make(this.password);
    }
  }

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @Expose({ groups: ['admin'] })
  @Column(() => DeletedTrail, { prefix: false })
  deleted_trail: DeletedTrail;

  @Expose({ groups: ['admin', 'me'] })
  @ManyToOne(() => AdminRole, (role) => role.admins, {
    nullable: false,
  })
  @JoinColumn()
  role: AdminRole;

  @OneToMany(() => AdminActivity, (entity) => entity.admin, {
    eager: false,
  })
  activities: AdminActivity[];
}
