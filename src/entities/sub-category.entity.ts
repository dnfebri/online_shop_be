import { Expose } from 'class-transformer';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { Category } from './category.entity';
import { Product } from './product.entity';
import { SubSubCategory } from './sub-sub-category.entity';

@Entity()
export class SubCategory extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @OneToMany(
    () => SubSubCategory,
    (sub_sub_category) => sub_sub_category.sub_category,
  )
  sub_sub_category?: SubSubCategory[];

  @ManyToOne(() => Category, (category) => category.sub_category)
  category?: Category;

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];

  @Expose({ groups: ['category'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
