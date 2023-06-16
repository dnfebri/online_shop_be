import { AuditTrail, DeletedTrail } from 'src/shared/utils/entity-helper';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  JoinColumn,
  OneToMany,
  ManyToOne,
} from 'typeorm';
import { ProductStatus } from './product-status.enum';
import { Expose } from 'class-transformer';
import { ProductVariants } from 'src/app-backoffice/product-variants/entities/product-variant.entity';
import { Categories } from 'src/app-backoffice/categories/entities/categories.entity';

@Entity()
export class Products {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Expose({ groups: ['admin'] })
  @Column()
  category_id: string;

  @Expose({ groups: ['admin'] })
  @Column()
  seller_id: string;

  @Expose({ groups: ['admin'] })
  @Column({ unique: true })
  slug: string;

  @Expose({ groups: ['admin'] })
  @Column()
  name: string;

  @Expose({ groups: ['admin'] })
  @Column()
  price: number;

  @Expose({ groups: ['admin'] })
  @Column()
  stock: number;

  @Expose({ groups: ['admin'] })
  @Column({
    type: 'enum',
    enum: ProductStatus,
    default: ProductStatus.ACTIVE,
  })
  status: string;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  auditTrail: AuditTrail;

  @Expose({ groups: ['admin'] })
  @Column(() => DeletedTrail, { prefix: false })
  deletedTrail: DeletedTrail;

  @Expose({ groups: ['admin'] })
  @OneToMany(() => ProductVariants, (pVariants) => pVariants.product)
  @JoinColumn()
  pVariants: ProductVariants[];

  @Expose({ groups: ['admin'] })
  @ManyToOne(() => Categories, (category) => category.products)
  category: Categories;
}
