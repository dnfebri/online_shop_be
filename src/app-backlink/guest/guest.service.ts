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
// import { CustomStatusException } from 'src/shared/exceptions/custom.exception';

@Injectable()
export class GuestService {
  constructor(
    private readonly userService: UserService,
    private readonly productService: ProductService,
    private readonly cartService: CartService,
  ) {}

  async createOrder(payload: OrderCreateDto): Promise<User> {
    // const productIdArray = payload.productId;
    const productQtyArray = payload.quantity;
    const user = await this.userService.findOne({
      phone: payload.phone,
    });
    // console.log(productIdArray.join(', '));
    const products = await this.productService.findIn({
      id: In(payload.productId),
    });
    if (products.length !== payload.productId.length) {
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
      products.forEach(async (product, index) => {
        await this.cartService.create(
          {
            product_id: product.id,
            qty: +productQtyArray[index],
          },
          user,
        );
      });
      throw new NotAcceptableException(`User already exist`);
    }

    const userCreate = await this.userService.create({
      name: payload.name,
      phone: payload.phone,
      password: payload.phone,
      referral: payload.referral,
      status: UserStatus.ACTIVE,
    });

    productQtyArray.forEach(async (qty, index) => {
      await this.cartService.create(
        {
          product_id: products[index].id,
          qty: +qty,
        },
        userCreate,
      );
    });

    return userCreate;
  }
}
