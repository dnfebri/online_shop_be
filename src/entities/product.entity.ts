import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Cart } from './cart.entity';
import { Variant } from './variant.entity';
import { OrderItem } from './order-item.entity';
import { Category } from './category.entity';

@Entity()
export class Product extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'json', nullable: true })
  imgs: string;

  @Column({ unique: true })
  slug: string;

  @Column()
  name: string;

  @Column()
  stock: number;

  @Column()
  price: number;

  @Column({ type: 'text' })
  description: string;

  @Column({
    default: true,
  })
  is_active: boolean;

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @ManyToOne(() => Category, (category) => category.product, {
    onDelete: 'CASCADE',
  })
  category: Category;

  @OneToMany(() => Cart, (cart) => cart.product)
  cart: Product[];

  @OneToMany(() => Variant, (variant) => variant.product)
  variant: Variant[];

  @OneToMany(() => OrderItem, (orderItem) => orderItem.product)
  order_item: OrderItem[];
}
