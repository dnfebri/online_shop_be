import { Injectable } from '@nestjs/common';
import { PaymentsService } from 'src/app-backoffice/payments/payments.service';
import { User } from 'src/entities/user.entity';
import { Checkout } from './checkout.interface';
import { ShipperService } from 'src/vendor/shipper/shipper.service';
import { CartService } from '../cart/cart.service';
import { OrdersService } from 'src/app-backoffice/orders/orders.service';

@Injectable()
export class CheckoutService {
  constructor(
    private readonly paymentService: PaymentsService,
    private readonly shipperService: ShipperService,
    private readonly cartService: CartService,
    private readonly orderService: OrdersService,
  ) {}

  async getCurrent(user: User): Promise<Checkout> {
    const payments = await this.paymentService.findMany({
      is_active: true,
    });
    const carts = await this.cartService.getSelected(user);
    // TODO get expeditions
    return {
      payments,
      expeditions: [],
      carts,
    };
  }

  // @Transaction
  async checkout(user: User): Promise<string> {
    // TODO validate payment
    // TODO validate expedition
    // TODO get selected carts
    const carts = await this.cartService.getSelected(user);
    console.log(carts);
    // TODO aggregate using xendit
    // TODO return invoice
    return user.id;
  }
}
