import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Product } from './product.entity';
import { Cart } from './cart.entity';

@Entity()
export class FlashSale extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'datetime', precision: 6 })
  start: Date;

  @Column({ type: 'datetime', precision: 6 })
  end: Date;

  @Column()
  price: number;

  @Column({ nullable: true })
  discount_flat: number;

  @Column({ nullable: true })
  discount_percent: number;

  @Column()
  margin_stock: number;

  @Column()
  discount_price: number;

  @JoinColumn()
  @ManyToOne(() => Product, (product) => product.flash_sale, {
    nullable: false,
  })
  product: Product;

  @OneToMany(() => Cart, (cart) => cart.flash_sale)
  carts: FlashSale[];

  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;
}
