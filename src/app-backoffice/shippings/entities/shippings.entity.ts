import { Expose } from 'class-transformer';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { ShippingStatus } from './shipping-status.enum';
import { AuditTrail, DeletedTrail } from 'src/shared/utils/entity-helper';

@Entity()
export class Shippings {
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
  @Column({
    type: 'enum',
    enum: ShippingStatus,
    default: ShippingStatus.ACTIVE,
  })
  is_active: string;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  auditTrail: AuditTrail;

  @Expose({ groups: ['admin'] })
  @Column(() => DeletedTrail, { prefix: false })
  deletedTrail: DeletedTrail;
}
