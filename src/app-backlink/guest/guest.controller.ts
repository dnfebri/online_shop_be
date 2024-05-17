import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Post,
  Query,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { GuestService } from './guest.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { OrderCreateDto } from './dto/order-crete.dto';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { User } from 'src/entities/user.entity';
import { AddressCreateDto } from './dto/address-create.dto';
import { AddressService } from 'src/app-store/address/address.service';
import { UserService } from '../user/user.service';
import { Address } from 'src/entities/address.entity';
import { CartService } from 'src/app-store/cart/cart.service';
import { Checkout } from 'src/app-store/checkout/checkout.interface';
import { CheckoutService } from 'src/app-store/checkout/checkout.service';
import { CreateCheckoutGuestDto } from './dto/create-checkout-guest.dto';
import { PricingCheckoutGuestDto } from './dto/pricing-checkout-guest.dto';
import { Order } from 'src/entities/order.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { OrderService } from 'src/app-store/order/order.service';
import { GetOrderInvoiceDto } from './dto/get-order-invoice.dto';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { AuthUserService } from 'src/auth/auth-user.service';

@ApiTags('Guest')
@Controller({
  path: 'backlink/guest',
  version: '1',
})
@Controller('guest')
export class GuestController {
  constructor(
    private guestService: GuestService,
    private readonly authUserService: AuthUserService,
    private readonly userService: UserService,
    private readonly addressService: AddressService,
    private readonly cartService: CartService,
    private readonly checkoutService: CheckoutService,
    private readonly orderService: OrderService,
  ) {}

  @SerializeOptions({
    groups: ['me'],
  })
  @Post()
  @HttpCode(HttpStatus.OK)
  async createOrder(
    @Body() payload: OrderCreateDto,
  ): Promise<OkResponse<{ token: string; user: User }>> {
    return okTransform(await this.guestService.createOrder(payload));
  }

  @Post('address/add')
  @ApiBearerAuth()
  @UseGuards(AuthUserGuard)
  @HttpCode(HttpStatus.OK)
  async createAddress(
    @SessionUser() user: User,
    @Body() addressCreateDto: AddressCreateDto,
  ): Promise<OkResponse<Address>> {
    return okTransform(
      await this.addressService.create(addressCreateDto, user),
    );
  }

  @Get(':phone')
  async getCart(
    @Param('phone') phone: string,
  ): Promise<OkResponse<NullableType<User>>> {
    const user = await this.userService.findOne({
      phone: phone,
    });
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    return okTransform(await this.authUserService.me(user));
    // return okTransform(await this.cartService.getAll(user, false, true));
  }

  @Get('checkout/:phone')
  async getCheckout(
    @Param('phone') phone: string,
  ): Promise<OkResponse<Checkout>> {
    const user = await this.userService.findOne({
      phone: phone,
    });
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    return okTransform(await this.checkoutService.getCurrent(user));
  }

  @Post('checkout/:phone')
  async checkout(
    @Body() payload: CreateCheckoutGuestDto,
    @Param('phone') phone: string,
  ): Promise<OkResponse<object>> {
    const user = await this.userService.findOne({
      phone: phone,
    });
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    return okTransform(await this.checkoutService.checkout(payload, user));
  }

  @Post('shipping/rate')
  async shippingRates(
    @Body() payload: PricingCheckoutGuestDto,
  ): Promise<OkResponse<any>> {
    const user = await this.userService.findOne({
      phone: payload.phone,
    });
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    return okTransform(await this.checkoutService.shippingRates(payload, user));
  }

  @Get('order')
  async findInvoice(
    @Query() payload: GetOrderInvoiceDto,
  ): Promise<OkResponse<NullableType<Order>>> {
    const user = await this.userService.findOne({
      phone: payload.phone,
    });
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    return okTransform(
      await this.orderService.findOneByInvoice(payload.invoice, user),
    );
  }
}
