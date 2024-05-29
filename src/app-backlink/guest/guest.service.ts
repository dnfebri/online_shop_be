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
import { AuthUserService } from 'src/auth/auth-user.service';
import { AddressCreateDto } from './dto/address-create.dto';
import { AddressService } from 'src/app-store/address/address.service';
import { Address } from 'src/entities/address.entity';
import { GuestOrderEvent } from 'src/auth/events';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { CreateCheckoutGuestDto } from './dto/create-checkout-guest.dto';
import { CheckoutService } from 'src/app-store/checkout/checkout.service';
import { MSGEVEN } from 'src/shared/constants/events/message';
import { ConfigService } from '@nestjs/config';
import { AllConfigType } from 'src/shared/config/config.type';

@Injectable()
export class GuestService {
  constructor(
    private readonly addressService: AddressService,
    private readonly authUserService: AuthUserService,
    private readonly userService: UserService,
    private readonly productService: ProductService,
    private readonly cartService: CartService,
    private readonly checkoutService: CheckoutService,
    private configService: ConfigService<AllConfigType>,
    private eventEmitter: EventEmitter2,
  ) {}

  async createOrder(
    payload: OrderCreateDto,
  ): Promise<{ token: string; user: User; status: number; message: string }> {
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
      const { token } = await this.authUserService.getTokenByPhone(user.phone);

      products.forEach(async (product, index) => {
        await this.cartService.create(
          {
            product_id: product.id,
            qty: +productQtyArray[index],
          },
          user,
        );
      });

      return {
        token: token,
        user,
        status: 200,
        message: 'User already exists',
      };
    }

    const userCreate = await this.userService.create({
      name: payload.name,
      phone: payload.phone,
      password: payload.phone,
      referral: payload.referral,
      status: UserStatus.ACTIVE,
    });
    const { token } = await this.authUserService.getTokenByPhone(
      userCreate.phone,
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

    return {
      token,
      user: userCreate,
      status: 201,
      message: 'User has been created',
    };
  }

  async createAddress(payload: AddressCreateDto, user: User): Promise<Address> {
    const address = await this.addressService.create(payload, user);
    return await this.addressService.updateDefault(address.id, user);
  }

  async checkout(
    payload: CreateCheckoutGuestDto,
    user: User,
    feDomain?: string,
  ) {
    const invoice: any = await this.checkoutService.checkout(payload, user);

    const domain = feDomain
      ? feDomain
      : this.configService.get('app.frontendDomain', {
          infer: true,
        });

    this.eventEmitter.emit(
      MSGEVEN.GUEST_ORDER,
      new GuestOrderEvent(
        user,
        invoice.invoice as string,
        domain ?? 'localhost',
      ),
    );
    return invoice;
  }
}
