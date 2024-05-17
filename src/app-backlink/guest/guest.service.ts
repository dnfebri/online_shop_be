import {
  Injectable,
  NotAcceptableException,
  NotFoundException,
} from '@nestjs/common';
import { OrderCreateDto } from './dto/order-crete.dto';
import { UserService } from '../user/user.service';
import { In } from 'typeorm';
import { ProductService } from 'src/app-store/product/prodcut.service';
import { UserStatus } from 'src/enums';
import { CartService } from 'src/app-store/cart/cart.service';
import { User } from 'src/entities/user.entity';
import { JwtService } from '@nestjs/jwt';
import { CacheService } from 'src/core/cache/cache.service';
import { formatString } from 'src/shared/utils/string';
import { CACHE_KEY_AUTH } from 'src/shared/constants';
import { parseTimeToSeconds } from 'src/shared/utils/date';
// import { CustomStatusException } from 'src/shared/exceptions/custom.exception';

@Injectable()
export class GuestService {
  constructor(
    private readonly jwtService: JwtService,
    private cacheService: CacheService,
    private readonly userService: UserService,
    private readonly productService: ProductService,
    private readonly cartService: CartService,
  ) {}

  async createOrder(
    payload: OrderCreateDto,
  ): Promise<{ token: string; user: User }> {
    const productQtyArray = payload.quantity;
    const user = await this.userService.findOne({
      phone: payload.phone,
    });

    const products = await this.productService.findIn({
      id: In(payload.productId),
    });
    if (
      products.length !== payload.productId.length ||
      products.length !== productQtyArray.length
    ) {
      throw new NotFoundException(`Product not found`);
    }

    // checking product stock and active
    const allQtyAvailable = productQtyArray.every((q) => {
      return products.some((item) => item.stock > +q);
    });
    const checkActive = products.every((item) => item.is_active);
    if (!allQtyAvailable) {
      throw new NotAcceptableException(`Product stock not enough`);
    }
    if (!checkActive) {
      throw new NotAcceptableException(`Product not found`);
    }

    if (user) {
      // const token = this.jwtService.sign({
      //   id: user.id,
      //   name: user.name,
      //   access: 'user',
      // });
      await this.cacheService.set(
        formatString(CACHE_KEY_AUTH.SESSION, user.id),
        true,
        parseTimeToSeconds('1h'),
      );

      products.forEach(async (product, index) => {
        await this.cartService.create(
          {
            product_id: product.id,
            qty: +productQtyArray[index],
          },
          user,
        );
      });

      return { token: 'kosong', user };
    }

    const userCreate = await this.userService.create({
      name: payload.name,
      phone: payload.phone,
      password: payload.phone,
      referral: payload.referral,
      status: UserStatus.ACTIVE,
    });

    const token = this.jwtService.sign({
      id: userCreate.id,
      name: userCreate.name,
      access: 'user',
    });
    await this.cacheService.set(
      formatString(CACHE_KEY_AUTH.SESSION, userCreate.id),
      true,
      parseTimeToSeconds('1h'),
    );

    productQtyArray.forEach(async (qty, index) => {
      await this.cartService.create(
        {
          product_id: products[index].id,
          qty: +qty,
        },
        userCreate,
      );
    });

    return { token, user: userCreate };
  }
}
