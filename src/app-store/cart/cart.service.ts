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

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
    private productService: ProductService,
    private productVariantService: ProductVariantService,
  ) { }

  findOne(fields: EntityCondition<Cart>): Promise<NullableType<Cart>> {
    return this.cartRepository.findOne({
      where: fields,
    });
  }

  async getAll(user: User): Promise<Cart[]> {
    return await this.cartRepository.find({
      where: {
        user: { id: user.id },
      },
    });
  }

  async create(createCartDto: CreateCartDto, user: User): Promise<Cart> {
    
    console.log(createCartDto)

    const product = await this.productService.findOne({
      id: createCartDto.product_id,
      is_active: true,
    });

    if (!product) throw new BadRequestException('Product not found');

    Object.assign(createCartDto, { user, product });
    let stock = product.stock
    let findOptions = { user: { id: user.id }, product: { id: product.id } }

    if (createCartDto.variant_id) {
      const variant = await this.productVariantService.findOne({
        id: createCartDto.variant_id,
        product: { id: createCartDto.product_id },
      });

      if (!variant)
        throw new BadRequestException('Variant product not found');

      Object.assign(createCartDto, { variant });
      stock = variant.stock
      Object.assign(findOptions, { variant: { id: variant.id } })
    }

    const cart = await this.findOne(findOptions)
    if (cart) {
      Object.assign(createCartDto, { qty: cart.qty + createCartDto.qty })
      Object.assign(cart, createCartDto);
    }

    if (stock < createCartDto.qty) throw new BadRequestException('Stock not available');

    return this.cartRepository.save(cart ?? createCartDto);
  }

  async update(
    id: number,
    updateAddressDto: UpdateCartDto,
    user: User,
  ): Promise<Cart> {
    
    
    console.log(updateAddressDto)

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
