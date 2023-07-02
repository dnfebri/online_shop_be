import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Cart } from 'src/entities/cart.entity';
import { User } from 'src/entities/user.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { Repository } from 'typeorm';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { ProductService } from '../product/prodcut.service';
import { ProductVariantService } from '../product-variant/product-variant.service';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { CartInterface, CartSummaryInterface } from './cart.interface';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    private productService: ProductService,
    private productVariantService: ProductVariantService,
  ) {}

  count(fields: EntityCondition<Cart>): Promise<NullableType<number>> {
    return this.cartRepository.count({
      where: fields,
    });
  }

  findOne(fields: EntityCondition<Cart>): Promise<NullableType<Cart>> {
    return this.cartRepository.findOne({
      where: fields,
    });
  }

  async getAll(user: User) {
    return await this.cartRepository
      .createQueryBuilder('cart')
      .leftJoin('cart.product', 'product')
      .leftJoin('cart.variant', 'variant')
      .where('cart.user_id = :user', { user: user.id })
      .select([
        'cart.id as id',
        'product.id as product_id',
        'cart.is_checked as is_checked',
        'product.slug as slug',
        'IF(variant.id, CONCAT(product.name, " - ", variant.name), product.name ) as name',
        'IF(variant.id, variant.stock, product.stock ) as stock',
        'IF(variant.id, variant.price, product.price ) as price',
        'cart.qty as qty',
        'IF(variant.id, variant.price*cart.qty, product.price*cart.qty) as subtotal',
        'cart.note as note',
      ])
      .getRawMany();
  }

  async getSelected(user: User): Promise<CartInterface[]> {
    return await this.cartRepository
      .createQueryBuilder('cart')
      .leftJoin('cart.product', 'product')
      .leftJoin('cart.variant', 'variant')
      .where('cart.user_id = :user and is_checked = true', { user: user.id })
      .select([
        'cart.id as id',
        'product.id as product_id',
        'variant.id as variant_id',
        'cart.is_checked as is_checked',
        'product.slug as slug',
        'IF(variant.id, CONCAT(product.name, " - ", variant.name), product.name ) as name',
        'IF(variant.id, variant.stock, product.stock ) as stock',
        'IF(variant.id, variant.price, product.price ) as price',
        'IF(variant.id, variant.weight, product.weight) as weight',
        'IF(variant.id, variant.height, product.height) as height',
        'IF(variant.id, variant.width, product.width) as width',
        'IF(variant.id, variant.length, product.length) as length',
        'IF(variant.id, variant.reward, product.reward) as reward',
        'cart.qty as qty',
        'IF(variant.id, variant.price*cart.qty, product.price*cart.qty) as subtotal',
        'cart.note as note',
      ])
      .getRawMany();
  }

  async getSummarySelected(user: User): Promise<CartSummaryInterface> {
    const result = await this.cartRepository
      .createQueryBuilder('cart')
      .leftJoin('cart.product', 'product')
      .leftJoin('cart.variant', 'variant')
      .where('cart.user_id = :user and is_checked = true', { user: user.id })
      .select([
        'CAST(SUM(IF(variant.id, variant.price*cart.qty, product.price*cart.qty)) AS DECIMAL) as amount',
        'sum(IF(variant.id, variant.weight/1000*cart.qty, product.weight/1000*cart.qty)) as weight',
        'sum(IF(variant.id, variant.height*cart.qty, product.height*cart.qty)) as height',
        'sum(IF(variant.id, variant.width*cart.qty, product.width*cart.qty)) as width',
        'sum(IF(variant.id, variant.length*cart.qty, product.length*cart.qty)) as length',
      ])
      .getRawOne();

    result.amount = Number(result.amount);
    result.weight = Number(result.weight);
    result.height = Number(result.height);
    result.width = Number(result.width);
    result.length = Number(result.length);

    return result;
  }

  async create(createCartDto: CreateCartDto, user: User): Promise<Cart> {
    const product = await this.productService.findOne({
      id: createCartDto.product_id,
      is_active: true,
    });

    if (!product) throw new BadRequestException('Product not found');

    Object.assign(createCartDto, { user, product });
    let stock = product.stock;
    const findOptions = { user: { id: user.id }, product: { id: product.id } };

    if (createCartDto.variant_id) {
      const variant = await this.productVariantService.findOne({
        id: createCartDto.variant_id,
        product: { id: createCartDto.product_id },
      });

      if (!variant) throw new BadRequestException('Variant product not found');

      Object.assign(createCartDto, { variant });
      stock = variant.stock;
      Object.assign(findOptions, { variant: { id: variant.id } });
    } else {
      const countVariant = await this.productVariantService.count({
        product: { id: createCartDto.product_id },
      });

      if (countVariant)
        throw new BadRequestException('Product variant must be selected');
    }

    const cart = await this.findOne(findOptions);
    if (cart) {
      Object.assign(createCartDto, { qty: cart.qty + createCartDto.qty });
      Object.assign(cart, createCartDto);
    }

    if (stock < createCartDto.qty)
      throw new BadRequestException('Stock not available');

    return this.cartRepository.save(cart ?? createCartDto);
  }

  async update(
    id: number,
    updateAddressDto: UpdateCartDto,
    user: User,
  ): Promise<Cart> {
    console.log(updateAddressDto);

    const cart = await this.findOne({ id: id, user: { id: user.id } });

    if (!cart) {
      throw new BadRequestException('Cart not found');
    }

    Object.assign(cart, updateAddressDto);

    return this.cartRepository.save(cart);
  }

  async delete(id: number, user: User): Promise<Cart> {
    const cart = await this.findOne({ id: id, user: { id: user.id } });

    if (!cart) {
      throw new BadRequestException('Cart not found');
    }

    return await this.cartRepository.remove(cart);
  }
}
