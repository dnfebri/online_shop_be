import { Expose } from 'class-transformer';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import {
  AuditTrail,
  DeletedTrail,
  EntityHelper,
} from 'src/shared/utils/entity-helper';

@Entity()
export class PaymentChannels extends EntityHelper {
  @PrimaryGeneratedColumn('uuid')
  id: string;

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
  @Column()
  fee: number;

  @Expose({ groups: ['admin'] })
  @Column()
  fee_percentage: number;

  @Expose({ groups: ['admin'] })
  @Column()
  min_amount: number;

  @Expose({ groups: ['admin'] })
  @Column()
  max_amount: number;

  @Expose({ groups: ['admin'] })
  @Column({
    default: true,
  })
  is_active: boolean;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @Expose({ groups: ['admin'] })
  @Column(() => DeletedTrail, { prefix: false })
  deleted_trail: DeletedTrail;
}
