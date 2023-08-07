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
import { Exclude, Expose } from 'class-transformer';
import { OrderItem } from './order-item.entity';

@Entity()
export class ProductVariant extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ nullable: true })
  img: string;

  @Column({ nullable: true })
  sku: string;

  @Column()
  name: string;

  @Column({ unsigned: true })
  stock: number;

  @Column({ unsigned: true })
  price: number;

  @Column({ unsigned: true })
  weight: number;

  @Column({ unsigned: true })
  height: number;

  @Column({ unsigned: true })
  length: number;

  @Column({ unsigned: true })
  width: number;

  @Expose({ groups: ['admin'] })
  @Column({ type: 'json', nullable: true })
  reward: object;

  @Expose({ groups: ['product-variant'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @Exclude({ toPlainOnly: true })
  @ManyToOne(() => Product, (product) => product.variants, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  product: Product;

  @OneToMany(() => OrderItem, (orderItem) => orderItem.variant)
  order_item: OrderItem[];

  @OneToMany(() => Cart, (cart) => cart.variant)
  carts: Cart[];
}
