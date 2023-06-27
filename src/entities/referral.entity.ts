import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Column, Entity, Index, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Referral extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  code: string;

  @Index()
  @Column()
  parent_code: string;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
