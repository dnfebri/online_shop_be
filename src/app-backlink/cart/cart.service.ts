import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Cart } from 'src/entities/cart.entity';
import { User } from 'src/entities/user.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { Repository } from 'typeorm';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { CartInterface, CartSummaryInterface } from './cart.interface';
import { BuyAgainDTO } from './dto/buy-again.dto';
import { ProductService } from 'src/app-store/product/prodcut.service';
import { OrderService } from 'src/app-store/order/order.service';
import { ProductVariantService } from 'src/app-store/product-variant/product-variant.service';
import { FlashSaleService } from 'src/app-store/flash-sale/flash-sale.service';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    private productService: ProductService,
    private orderService: OrderService,
    private productVariantService: ProductVariantService,
    private flashSaleService: FlashSaleService,
  ) {}

  count(fields: EntityCondition<Cart>): Promise<NullableType<number>> {
    return this.cartRepository.count({
      where: fields,
    });
  }

  findOne(fields: EntityCondition<Cart>): Promise<NullableType<Cart>> {
    const queryBuilder = this.cartRepository
      .createQueryBuilder('cart')
      .leftJoin('cart.product', 'product')
      .leftJoin('cart.user', 'user')
      .leftJoinAndSelect(
        'cart.flash_sale',
        'flash_sale',
        'flash_sale.start < :now AND flash_sale.end > :now AND margin_stock > 0',
        { now: new Date() },
      );

    for (const field in fields) {
      if (fields.hasOwnProperty(field)) {
        if (field == 'id') {
          queryBuilder.andWhere(`cart.${field} = :${field}`, {
            [field]: fields[field],
          });
        } else {
          queryBuilder.andWhere(`${field}.id = :${field}`, {
            [field]: fields[field].id,
          });
        }
      }
    }

    const cart = queryBuilder.getOne();
    return cart;

    // return this.cartRepository.findOne({
    //   where: fields,
    // });
  }

  async getAll(
    user: User,
    is_selected = false,
    for_checkout = false,
  ): Promise<CartInterface[]> {
    const carts = this.cartRepository
      .createQueryBuilder('cart')
      .leftJoin('cart.product', 'product')
      .leftJoin('cart.variant', 'variant')
      .leftJoin('product.brand', 'brand')
      .leftJoin('cart.flash_sale', 'flash_sale')
      .where('cart.user_id = :user', { user: user.id });

    if (is_selected) carts.andWhere('is_checked = true');

    let select = [
      'cart.id as id',
      'cart.is_checked as is_checked',
      'product.coin_level as coin_level',
      'product.bundling as bundling',
      'product.minimum_item_calculation as minimum_item_calculation',
      'product.slug as slug',
      'IF(variant.id, variant.img, JSON_EXTRACT(imgs, "$[0]") ) as img',
      'IF(variant.id, CONCAT(product.name, " - ", variant.name), product.name ) as name',
      'IF(variant.id, variant.stock, product.stock ) as stock',
      'IF(variant.id, variant.price, product.price ) as price',
      'cart.qty as qty',
      'IF(variant.id, variant.price*cart.qty,IF(flash_sale.id, flash_sale.discount_price*cart.qty, product.price*cart.qty)) as subtotal',
      'cart.note as note',
    ];

    if (for_checkout) {
      select = select.concat([
        'product.id as product_id',
        'variant.id as variant_id',
        'IF(variant.id, variant.weight, product.weight) as weight',
        'IF(variant.id, variant.height, product.height) as height',
        'IF(variant.id, variant.width, product.width) as width',
        'IF(variant.id, variant.length, product.length) as length',
        'IF(variant.id, variant.reward, brand.reward) as reward',
      ]);
    }

    const flashSaleSubquery = this.cartRepository
      .createQueryBuilder('cart_sub')
      .leftJoin('cart_sub.flash_sale', 'flash_sale_sub')
      .select(
        'CASE ' +
          'WHEN flash_sale_sub.id IS NULL THEN NULL ' +
          'ELSE JSON_OBJECT(' +
          ' "id", flash_sale_sub.id,' +
          ' "price", flash_sale_sub.price,' +
          // ' "discount", flash_sale_sub.discount,' +
          ' "discount_price", flash_sale_sub.discount_price,' +
          ' "margin_stock", flash_sale_sub.margin_stock,' +
          ' "start", flash_sale_sub.start,' +
          ' "end", flash_sale_sub.end' +
          ')' +
          'END',
      )
      .where('cart_sub.id = cart.id')
      .getQuery();

    select.push(`(${flashSaleSubquery}) as flash_sale`);

    return await carts.select(select).getRawMany();
  }

  async getSummarySelected(user: User): Promise<CartSummaryInterface> {
    const result = await this.cartRepository
      .createQueryBuilder('cart')
      .leftJoin('cart.product', 'product')
      .leftJoin('cart.variant', 'variant')
      .leftJoin('cart.flash_sale', 'flash_sale')
      .where('cart.user_id = :user and is_checked = true', { user: user.id })
      .select([
        'CAST(SUM(IF(variant.id, variant.price * cart.qty, IF(flash_sale.id, flash_sale.discount_price*cart.qty, product.price*qty))) AS DECIMAL) as amount',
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

  async getSummarySelectedV2(user: User): Promise<CartSummaryInterface> {
    const carts = await this.cartRepository.find({
      where: { user: { id: user.id }, is_checked: true },
      relations: { product: true, flash_sale: true, variant: true },
    });

    const dimensions = carts.map((item) => {
      const { flash_sale, variant, product, qty } = item;
      const amount = flash_sale
        ? flash_sale.discount_price * qty
        : variant
        ? variant.price * qty
        : product.price * qty;
      const dimension = variant ? variant : product;
      return {
        amount,
        weight: (dimension.weight / 1000) * qty,
        height: dimension.height,
        width: dimension.width,
        length: dimension.length,
      };
    });

    const amount = dimensions.reduce((acc, dim) => acc + dim.amount, 0);
    const weight = dimensions.reduce((acc, dim) => acc + dim.weight, 0);
    const height = Math.max(...dimensions.map((dim) => dim.height));
    const width = dimensions.reduce((acc, dim) => acc + dim.width, 0);
    const length = Math.max(...dimensions.map((dim) => dim.length));

    return { amount, weight, height, width, length };
  }

  async create(createCartDto: CreateCartDto, user: User): Promise<Cart> {
    const product = await this.productService.findOne({
      id: createCartDto.product_id,
      is_active: true,
    });

    if (!product) throw new BadRequestException('Product not found');
    if (createCartDto.flash_sale_id) {
      const flash_sale = await this.flashSaleService.findOne({
        id: createCartDto.flash_sale_id,
      });
      Object.assign(createCartDto, { user, product, flash_sale });
    } else Object.assign(createCartDto, { user, product });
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
      if (cart.flash_sale) {
        if (cart.qty + createCartDto.qty > cart.flash_sale.margin_stock)
          throw new BadRequestException(
            `Kamu telah memasukkan ${cart.qty} barang ke dalam keranjang. Kamu tidak bisa menambah jumlah barang di keranjang karena telah melebihi batas pembelian.`,
          );
      }
      if (cart.qty + createCartDto.qty > stock) {
        throw new BadRequestException(
          `Kamu telah memasukkan ${cart.qty} barang ke dalam keranjang. Kamu tidak bisa menambah jumlah barang di keranjang karena telah melebihi batas pembelian.`,
        );
      }
      Object.assign(createCartDto, { qty: cart.qty + createCartDto.qty });
      Object.assign(cart, createCartDto);
    }

    if (stock < createCartDto.qty)
      throw new BadRequestException(`Stock not available`);

    return this.cartRepository.save(cart ?? createCartDto);
  }

  async buyAgain(payload: BuyAgainDTO, user: User): Promise<Cart[]> {
    try {
      const order = await this.orderService.findOneByInvoice(
        payload.order_invoice,
        user,
      );
      if (!order) throw new BadRequestException();
      const currentCart = await this.getAll(user);
      if (currentCart)
        await Promise.all(
          currentCart.map(async (cart) => {
            await this.delete(cart.id, user);
          }),
        );
      const carts = order.order_items.map(async (items) => {
        if (!items.product) {
          throw new BadRequestException('Product not exist');
        }
        return await this.create(
          { product_id: items.product.id, qty: items.qty },
          user,
        );
      });

      const results = await Promise.all(carts);

      return results;
    } catch (error: any) {
      if (error?.response?.statusCode === 400) {
        throw new BadRequestException(error?.response?.message);
      }
      throw new InternalServerErrorException();
    }
  }

  async update(
    id: number,
    updateAddressDto: UpdateCartDto,
    user: User,
  ): Promise<Cart> {
    const cart = await this.findOne({ id: id, user: { id: user.id } });

    if (!cart) {
      throw new BadRequestException('Invalid cart');
    }

    Object.assign(cart, updateAddressDto);

    return this.cartRepository.save(cart);
  }

  async delete(id: number, user: User): Promise<Cart> {
    const cart = await this.findOne({ id: id, user: { id: user.id } });

    if (!cart) {
      throw new BadRequestException('Invalid cart');
    }

    return await this.cartRepository.remove(cart);
  }

  async toggle(user: User): Promise<CartInterface[]> {
    const countSelected = await this.cartRepository.count({
      where: { user: { id: user.id }, is_checked: true },
    });

    const countAll = await this.cartRepository.count({
      where: { user: { id: user.id } },
    });

    if (countSelected == countAll) {
      await this.cartRepository.update(
        { user: { id: user.id } },
        { is_checked: false },
      );
    } else {
      await this.cartRepository.update(
        { user: { id: user.id } },
        { is_checked: true },
      );
    }

    return await this.getAll(user);
  }

  async deleteSelected(user: User): Promise<Cart[]> {
    const cart = await this.cartRepository.find({
      where: { user: { id: user.id }, is_checked: true },
    });

    return await this.cartRepository.remove(cart);
  }
}
