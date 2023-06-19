import { User } from 'src/entities/user.entity';
import { EntityHelper } from 'src/shared/utils/entity-helper';
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Product } from './product.entity';
import { Variant } from './variant.entity';

@Entity()
export class Cart extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  qty: number;

  @Column({ nullable: true })
  note: string;

  @Column({
    default: true,
  })
  is_checked: boolean;

  @ManyToOne(() => User, (user) => user.cart, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  user: User;

  @ManyToOne(() => Product, (product) => product.cart, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  product: Product;

  @ManyToOne(() => Variant, (variant) => variant.cart, {
    onDelete: 'CASCADE',
    nullable: true,
  })
  variant: Variant;
}
