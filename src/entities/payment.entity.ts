import { Expose } from 'class-transformer';
import { Entity, PrimaryGeneratedColumn, Column, Unique } from 'typeorm';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { PaymentGroup, PaymentProvider } from 'src/enums';

@Entity()
@Unique(['code'])
export class Payment extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Expose({ groups: ['admin'] })
  @Column('enum', { enum: PaymentProvider })
  provider: PaymentProvider;

  @Column('enum', { enum: PaymentGroup })
  group: PaymentGroup;

  @Column({ nullable: true })
  img: string;

  @Expose({ groups: ['admin'] })
  @Column()
  code: string;

  @Column({ unsigned: true })
  fee_flat: number;

  @Column('float', { unsigned: true })
  fee_percentage: number;

  @Column({ default: 0, unsigned: true })
  min_amount: number;

  @Column({ default: 100000, unsigned: true })
  max_amount: number;

  @Column('json', { nullable: true })
  how_to_pay: string[];

  @Expose({ groups: ['admin'] })
  @Column({
    default: true,
  })
  is_active: boolean;

  @Expose({ groups: ['admin', 'payment'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
