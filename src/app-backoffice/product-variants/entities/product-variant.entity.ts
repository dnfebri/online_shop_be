import { Expose } from 'class-transformer';
import { Products } from 'src/app-backoffice/products/entities/product.entity';
import { AuditTrail, DeletedTrail } from 'src/shared/utils/entity-helper';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  JoinColumn,
  ManyToOne,
} from 'typeorm';

@Entity()
export class ProductVariants {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  product_id: string;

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
  @Column(() => AuditTrail, { prefix: false })
  auditTrail: AuditTrail;

  @Expose({ groups: ['admin'] })
  @Column(() => DeletedTrail, { prefix: false })
  deletedTrail: DeletedTrail;

  @ManyToOne(() => Products, (product) => product.pVariants)
  @JoinColumn()
  product: Products;
}
