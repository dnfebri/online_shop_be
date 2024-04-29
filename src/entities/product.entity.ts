import { AuditTrail, EntityHelper } from 'src/shared/utils/entity-helper';
import {
  Column,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { Cart } from './cart.entity';
import { ProductVariant } from './product-variant.entity';
import { OrderItem } from './order-item.entity';
import { Category } from './category.entity';
import { Expose } from 'class-transformer';
// import slugify from 'slugify';
import { SubCategory } from './sub-category.entity';
import { SubSubCategory } from './sub-sub-category.entity';
import { FlashSale } from './flash-sale.entity';
import { Brand } from './brand.entity';

@Entity()
@Unique('unique contraint', ['slug'])
export class Product extends EntityHelper {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'json', nullable: true })
  imgs: string[];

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

  @Column({ type: 'text', nullable: true })
  meta_title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ type: 'text', nullable: true })
  heading_sub_description: string;

  @Column({ type: 'text', nullable: true })
  sub_description: string;

  @Column({
    default: true,
  })
  is_active: boolean;

  @Column({ unsigned: true })
  weight: number;

  @Column({ unsigned: true })
  height: number;

  @Column({ unsigned: true })
  length: number;

  @Column({ unsigned: true })
  width: number;

  // @Expose({ groups: ['admin'] })
  // @Column({ type: 'json', nullable: true })
  // reward: object;

  // @Expose({ groups: ['admin'] })
  @Column({ type: 'json', nullable: true })
  coin_level: object;

  @Column({ unsigned: true, nullable: true })
  minimum_item_calculation: number;

  @Expose({ groups: ['product'] })
  @Column(() => AuditTrail, { prefix: false })
  audit_trail: AuditTrail;

  @Column({ type: 'json', nullable: true })
  bundling: object;

  @ManyToOne(() => Category, (category) => category.products, {
    nullable: false,
  })
  category: Category;

  @ManyToOne(() => SubCategory, (sub_category) => sub_category.products, {
    nullable: false,
  })
  sub_category: SubCategory;

  @ManyToOne(
    () => SubSubCategory,
    (sub_sub_category) => sub_sub_category.products,
    {
      nullable: false,
    },
  )
  sub_sub_category: SubSubCategory;

  @OneToMany(() => Cart, (cart) => cart.product)
  carts: Product[];

  @OneToMany(() => FlashSale, (flashSale) => flashSale.product)
  flash_sale: FlashSale[];

  @Expose({ groups: ['admin'] })
  @ManyToOne(() => Brand, (brand) => brand.products)
  brand: Brand;

  @OneToMany(() => ProductVariant, (variant) => variant.product)
  variants: ProductVariant[];

  @OneToMany(() => OrderItem, (orderItem) => orderItem.product)
  order_item: OrderItem[];

  // @BeforeInsert()
  // @BeforeUpdate()
  // private async _generateSlug() {
  //   const slug = slugify(this.name, { lower: true });

  //   let num = 2;
  //   let uniqueSlug = slug;

  //   // Check if slug is unique
  //   while (
  //     await Product.findOne({
  //       where: { id: this.id ? Not(this.id) : this.id, slug: uniqueSlug },
  //     })
  //   ) {
  //     uniqueSlug = `${slug}-${num}`;
  //     num++;
  //   }

  //   this.slug = uniqueSlug;
  // }
}
