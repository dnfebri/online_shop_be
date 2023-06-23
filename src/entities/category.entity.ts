import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Column, Entity, ManyToOne, OneToMany, PrimaryColumn } from 'typeorm';
import { Product } from './product.entity';

@Entity()
export class Category extends EntityHelper {
  @PrimaryColumn()
  id: number;

  @Column()
  name: string;

  @ManyToOne(() => Category, (category) => category.childrens)
  parent: Category;

  @OneToMany(() => Category, (category) => category.parent)
  childrens: Category[];

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
