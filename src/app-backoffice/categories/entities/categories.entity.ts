import { Expose } from 'class-transformer';
import { Products } from 'src/app-backoffice/products/entities/product.entity';
import { AuditTrail, DeletedTrail } from 'src/shared/utils/entity-helper';
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';

@Entity()
export class Categories {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Expose({ groups: ['admin'] })
  @Column()
  parent_id: string;

  @Expose({ groups: ['admin'] })
  @Column()
  name: string;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  auditTrail: AuditTrail;

  @Expose({ groups: ['admin'] })
  @Column(() => DeletedTrail, { prefix: false })
  deletedTrail: DeletedTrail;

  @OneToMany(() => Products, (products) => products.category)
  products: Products[];
}
