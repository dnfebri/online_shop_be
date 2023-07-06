import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Product } from './product.entity';
import { Expose } from 'class-transformer';

@Entity()
export class Category extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @ManyToOne(() => Category, (category) => category.childrens)
  parent?: Category;

  @OneToMany(() => Category, (category) => category.parent)
  childrens: Category[];

  @OneToMany(() => Product, (product) => product.category)
  products: Product[];

  @Expose({ groups: ['category'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
