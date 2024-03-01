import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Product } from './product.entity';
import { Expose } from 'class-transformer';

@Entity()
export class Brand extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Expose({ groups: ['admin'] })
  @Column({ type: 'json', nullable: true })
  reward: object;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @OneToMany(() => Product, (product) => product.brand)
  products: Product[];
}
