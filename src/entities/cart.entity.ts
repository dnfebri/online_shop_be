import { User } from 'src/entities/user.entity';
import { EntityHelper } from 'src/shared/utils/entity-helper';
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from './product.entity';
import { ProductVariant } from './product-variant.entity';
import { FlashSale } from './flash-sale.entity';

@Entity()
export class Cart extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unsigned: true })
  qty: number;

  @Column({ nullable: true })
  note: string;

  @Column({
    default: true,
  })
  is_checked: boolean;

  @ManyToOne(() => User, (user) => user.carts, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  user: User;

  @ManyToOne(() => Product, (product) => product.carts, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  product: Product;

  @ManyToOne(() => FlashSale, (flashSale) => flashSale.carts, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  flash_sale: FlashSale;

  @ManyToOne(() => ProductVariant, (variant) => variant.carts, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  variant: ProductVariant;
}
