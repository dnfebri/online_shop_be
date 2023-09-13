import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from './product.entity';
import { Expose } from 'class-transformer';
import { SubCategory } from './sub-category.entity';

@Entity()
export class Category extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  // @ManyToOne(() => Category, (category) => category.childrens)
  // parent?: Category;

  // @OneToMany(() => Category, (category) => category.parent)
  // childrens: Category[];

  @OneToMany(() => SubCategory, (subCategory) => subCategory.category)
  sub_category: SubCategory[];

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];

  @Expose({ groups: ['category'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
