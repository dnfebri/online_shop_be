import { Expose } from 'class-transformer';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';

@Entity()
export class Expedition extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Expose({ groups: ['admin'] })
  @Column()
  name: string;

  @Expose({ groups: ['admin'] })
  @Column()
  provider: string;

  @Expose({ groups: ['admin'] })
  @Column()
  code: string;

  @Expose({ groups: ['admin'] })
  @Column({
    default: true,
  })
  is_active: boolean;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
