import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';

import { User } from 'src/entities/user.entity';
import { Checkout } from './checkout.interface';
import { CartService } from '../cart/cart.service';
import { DataSource } from 'typeorm';
import { OrderItemService } from '../order-item/order-item.service';
import { OrderService } from '../order/order.service';
import { OrderPaymentService } from '../order-payment/order-payment.service';
import { OrderShippingService } from '../order-shipping/order-shipping.service';
import { UsersService } from '../user/users.service';
import { PaymentService } from '../payment/payment.service';
import { ExpeditionService } from '../expedition/expedition.service';
import { CreateCheckoutDto } from './dto/create-checkout.dto';
import {
  BalanceType,
  OrderStatus,
  PaymentProvider,
  PaymentStatus,
} from 'src/enums';
import { BalanceService } from '../balance/balance.service';
import { AddressService } from '../address/address.service';
import { SettingService } from 'src/core/setting/setting.service';
import { OrderItem } from 'src/entities/order-item.entity';
import { Cart } from 'src/entities/cart.entity';
import { CartInterface } from '../cart/cart.interface';

@Injectable()
export class CheckoutService {
  constructor(
    private readonly userService: UsersService,
    private readonly settingService: SettingService,
    private readonly addressService: AddressService,
    private readonly paymentService: PaymentService,
    private readonly expeditionService: ExpeditionService,
    private readonly cartService: CartService,
    private readonly orderService: OrderService,
    private readonly balanceService: BalanceService,
    private readonly orderItemService: OrderItemService,
    private readonly orderPaymentService: OrderPaymentService,
    private readonly orderShippingService: OrderShippingService,
    private datasource: DataSource,
  ) {}

  async getCurrent(user: User): Promise<Checkout> {
    const payments = await this.paymentService.findMany({
      is_active: true,
    });
    const carts = await this.cartService.getSelected(user);
    const address = await this.addressService.getAll(user);

    const setting: object = await this.settingService.findByKey(
      'SETTING:SHIPPER',
    );

    return {
      address,
      payments,
      expeditions: setting['type'],
      carts,
    };
  }

  // @Transaction
  async checkout(payload: CreateCheckoutDto, loginUser: User): Promise<string> {
    //validation
    const user = await this.userService.findOne({ id: loginUser.id });
    if (!user) throw new BadRequestException('invalid User');

    const payment = await this.paymentService.findOne({
      id: payload.payment_id,
    });
    if (!payment) throw new BadRequestException('invalid Payment');

    const address = await this.addressService.findOne({
      id: payload.address_id,
      user: { id: user.id },
    });
    if (!address) throw new BadRequestException('invalid Address');

    const countCart = await this.cartService.count({ user: { id: user.id } });
    if (!countCart) throw new BadRequestException('Carts is null');

    const amount = await this.cartService.getAmountSelected(user);

    if (payment.provider == PaymentProvider.BALANCE)
      if (amount > user.balance)
        throw new BadRequestException('Insufficient balance');

    const payment_fee = await this.paymentService.getFee(amount, payment);
    //end validation

    const queryRunner = this.datasource.createQueryRunner();

    try {
      await queryRunner.connect();

      await queryRunner.startTransaction();

      //create order
      const order = await this.orderService.create({
        payment_fee,
        shipping_fee: 0,
        amount,
        total_amount: payment_fee + 0 + amount,
        status:
          payment.provider == PaymentProvider.BALANCE
            ? OrderStatus.NEW
            : OrderStatus.PENDING,
        user,
      });

      //reduce balance
      if (payment.provider == PaymentProvider.BALANCE) {
        const reference =
          '#PO-' + user.id.split('-')[1].toUpperCase() + '-' + order.id;

        await this.balanceService.create(
          {
            reference,
            type: BalanceType.DEBIT,
            amount: order.total_amount,
            description: 'Purchase Order #' + order.invoice,
          },
          user,
        );
      }

      //create payment
      await this.orderPaymentService.create({
        name: payment.name,
        provider: payment.provider,
        code: payment.code,
        fee: payment_fee,
        order_amount: order.amount + order.shipping_fee,
        total_amount: order.total_amount,
        status:
          payment.provider == PaymentProvider.BALANCE
            ? PaymentStatus.PAID
            : PaymentStatus.PENDING,
        order,
      });

      await this.orderShippingService.create({
        receiver: address.receiver,
        phone: address.phone,
        destination: address.destination,
        origin: address.destination,
        courier: { cod: false, rate_id: 1, use_insurance: false },
      });

      const carts = await this.cartService.getSelected(user);

      carts.forEach(async (cart: CartInterface) => {
        await this.orderItemService.create({
          name: cart.name,
          price: cart.price,
          qty: cart.qty,
          note: cart.note,
          amount: cart.subtotal,
          product_info: {
            reward: cart.reward,
          },
          order,
        });
      });

      await queryRunner.commitTransaction();

      return order.invoice;
      
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('checkout transaction:', error);
      throw new InternalServerErrorException('checkout transaction error');
    } finally {
      await queryRunner.release();
    }
  }
}
