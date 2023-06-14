import { Expose, instanceToPlain } from 'class-transformer';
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
  createdAt: Date;

  @Column({ nullable: true, default: 'System' })
  @Expose({ groups: ['admin'] })
  createdBy: string;

  @UpdateDateColumn({ nullable: true })
  updatedAt: Date;

  @Column({ nullable: true })
  @Expose({ groups: ['admin'] })
  updatedBy: string;
}

export class DeletedTrail {
  @DeleteDateColumn({ nullable: true })
  deletedAt: Date;

  @Column({ nullable: true })
  @Expose({ groups: ['admin'] })
  deletedBy: string;
}
