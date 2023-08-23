import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { Product } from './product.entity';
import { Expose } from 'class-transformer';
import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import { SubCategory } from './sub-category.entity';

@Entity()
export class SubSubCategory extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @ManyToOne(() => SubCategory, (subCategory) => subCategory.sub_sub_category)
  sub_category?: SubCategory;

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];

  @Expose({ groups: ['category'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
