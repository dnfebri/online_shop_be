import { Expose } from 'class-transformer';
import { Products } from 'src/app-backoffice/products/entities/product.entity';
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

  @OneToMany(() => Products, (products) => products.category)
  products: Products[];
}
