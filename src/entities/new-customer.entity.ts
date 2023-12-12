import { Expose } from 'class-transformer';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity()
export class NewCustomer extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  // @Expose({ groups: ['admin'] })
  // @Column()
  // name: string;

  @OneToOne(() => User, (user) => user.newCustomer, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  @JoinColumn()
  user: User;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
