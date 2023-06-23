import { Exclude, Expose, instanceToPlain } from 'class-transformer';
import {
  AfterLoad,
  BaseEntity,
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export class EntityHelper extends BaseEntity {
  __typename?: string;

  @AfterLoad()
  setEntityName() {
    this.__typename = this.constructor.name;
  }

  toJSON() {
    return instanceToPlain(this);
  }
}

export class AuditTrail {
  @CreateDateColumn()
  created_at: Date;

  @Column({ nullable: true, default: 'System' })
  @Expose({ groups: ['admin'] })
  created_by: string;

  @UpdateDateColumn({ nullable: true })
  updated_at: Date;

  @Column({ nullable: true })
  @Expose({ groups: ['admin'] })
  updated_by: string;
}

export class DeletedTrail {
  @DeleteDateColumn({ nullable: true })
  @Expose({ groups: ['admin'] })
  deleted_at: Date;

  @Column({ nullable: true })
  @Expose({ groups: ['admin'] })
  deleted_by: string;
}

export class TOTPEntity {
  @Column({ type: String, nullable: true })
  @Exclude({ toPlainOnly: true })
  otp_secret: string | null;

  @Column({ type: String, nullable: true })
  @Exclude({ toPlainOnly: true })
  otp_value: string | null;
}

export class HTOTPEntity {
  @Column({ type: String, nullable: true })
  @Exclude({ toPlainOnly: true })
  otp_secret: string | null;

  @Column({ nullable: true })
  @Exclude({ toPlainOnly: true })
  otp_counter: number | null;

  @Column({ type: String, nullable: true })
  @Exclude({ toPlainOnly: true })
  otp_value: string | null;
}
