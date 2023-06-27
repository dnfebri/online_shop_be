import { Expose } from 'class-transformer';
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { PaymentProvider } from 'src/enums';

@Entity()
export class Payment extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Expose({ groups: ['admin'] })
  @Column()
  name: string;

  @Expose({ groups: ['admin'] })
  @Column('enum', { enum: PaymentProvider })
  provider: PaymentProvider;

  @Expose({ groups: ['admin'] })
  @Column()
  code: string;

  @Expose({ groups: ['admin'] })
  @Column()
  fee_flat: number;

  @Expose({ groups: ['admin'] })
  @Column()
  fee_percentage: number;

  @Expose({ groups: ['admin'] })
  @Column({ default: 0 })
  min_amount: number;

  @Expose({ groups: ['admin'] })
  @Column({ default: 100000 })
  max_amount: number;

  @Expose({ groups: ['admin'] })
  @Column({
    default: true,
  })
  is_active: boolean;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
