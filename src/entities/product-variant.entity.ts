import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Product } from './product.entity';
import { Cart } from './cart.entity';
import { Expose } from 'class-transformer';
import { Image } from 'src/shared/types/image.type';

@Entity()
export class ProductVariant extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'json', nullable: true })
  imgs: Image;

  @Column()
  name: string;

  @Column({ unsigned: true })
  stock: number;

  @Column({ unsigned: true })
  price: number;

  @Expose({ groups: ['admin'] })
  @Column({ type: 'json', nullable: true })
  reward: object;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @ManyToOne(() => Product, (product) => product.variants, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  product: Product;

  @OneToMany(() => Cart, (cart) => cart.variant)
  carts: Cart[];
}
