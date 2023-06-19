import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Column, Entity, OneToMany, PrimaryColumn } from 'typeorm';
import { Product } from './product.entity';

@Entity()
export class Category extends EntityHelper {
  @PrimaryColumn()
  id: number;

  @Column({ nullable: true })
  parent_id: number;

  @Column()
  name: string;

  @Column(() => AuditTrail, { prefix: false })
  auditTrail: AuditTrail;

  @OneToMany(() => Product, (product) => product.category)
  product: Product[];
}
