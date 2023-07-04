import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Cart } from './cart.entity';
import { ProductVariant } from './product-variant.entity';
import { OrderItem } from './order-item.entity';
import { Category } from './category.entity';
import { Expose } from 'class-transformer';

@Entity()
export class Product extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'json', nullable: true })
  imgs: object;

  @Column({ unique: true })
  slug: string;

  @Column({ nullable: true })
  sku: string;

  @Column()
  name: string;

  @Column({ unsigned: true })
  stock: number;

  @Column({ unsigned: true })
  price: number;

  @Column({ type: 'text' })
  description: string;

  @Expose({ groups: ['admin'] })
  @Column({
    default: true,
  })
  is_active: boolean;

  @Expose({ groups: ['admin'] })
  @Column({ unsigned: true })
  weight: number;

  @Expose({ groups: ['admin'] })
  @Column({ unsigned: true })
  height: number;

  @Expose({ groups: ['admin'] })
  @Column({ unsigned: true })
  length: number;

  @Expose({ groups: ['admin'] })
  @Column({ unsigned: true })
  width: number;

  @Expose({ groups: ['admin'] })
  @Column({ type: 'json', nullable: true })
  reward: object;

  @Expose({ groups: ['admin'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @ManyToOne(() => Category, (category) => category.products, {
    nullable: false,
  })
  category: Category;

  @OneToMany(() => Cart, (cart) => cart.product)
  carts: Product[];

  @OneToMany(() => ProductVariant, (variant) => variant.product)
  variants: ProductVariant[];

  @OneToMany(() => OrderItem, (orderItem) => orderItem.product)
  order_item: OrderItem[];
}
