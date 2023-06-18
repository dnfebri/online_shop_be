import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Cart } from 'src/entities/cart.entity';
import { User } from 'src/entities/user.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { Repository } from 'typeorm';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(Cart)
    private cartRepository: Repository<Cart>,
  ) {}

  async findOne(id: number, user: User): Promise<NullableType<Cart>> {
    return await this.cartRepository.findOne({
      where: {
        id: id,
        user: { id: user.id },
      },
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
    // if(true)
    //     throw new BadRequestException('Area not found');
    // }

    Object.assign(createCartDto, { user });
    return this.cartRepository.save(createCartDto);
  }

  async update(
    id: number,
    updateAddressDto: UpdateCartDto,
    user: User,
  ): Promise<Cart> {
    const cart = await this.findOne(id, user);

    if (!cart) {
      throw new BadRequestException('Cart not found');
    }

    Object.assign(cart, updateAddressDto);

    return this.cartRepository.save(cart);
  }

  async delete(id: number, user: User): Promise<Cart> {
    const cart = await this.findOne(id, user);

    if (!cart) {
      throw new BadRequestException('Cart not found');
    }

    return await this.cartRepository.remove(cart);
  }
}
