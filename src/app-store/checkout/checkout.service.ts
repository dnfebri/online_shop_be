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
import { CreateCheckoutDto } from './dto/create-checkout.dto';
import {
  BalanceType,
  OrderStatus,
  PaymentGroup,
  PaymentProvider,
  PaymentStatus,
} from 'src/enums';
import { BalanceService } from '../balance/balance.service';
import { AddressService } from '../address/address.service';
// import { SettingService } from 'src/core/setting/setting.service';
import { CartInterface } from '../cart/cart.interface';
import { XenditService } from 'src/vendor/xendit/xendit.service';
import { XenditVirtualAccountPayload } from 'src/vendor/xendit/intefaces';
import { ShipperService } from 'src/vendor/shipper/shipper.service';
import { ulid } from 'ulid';
import { PricingCheckoutDto } from './dto/pricing-checkout.dto';
import { decrypt, encrypt } from 'src/shared/utils/encryptor';

@Injectable()
export class CheckoutService {
  constructor(
    private readonly userService: UsersService,
    // private readonly settingService: SettingService,
    private readonly addressService: AddressService,
    private readonly paymentService: PaymentService,
    private readonly cartService: CartService,
    private readonly orderService: OrderService,
    private readonly balanceService: BalanceService,
    private readonly orderItemService: OrderItemService,
    private readonly orderPaymentService: OrderPaymentService,
    private readonly orderShippingService: OrderShippingService,
    private readonly xenditService: XenditService,
    private readonly shipperService: ShipperService,
    private datasource: DataSource,
  ) {}

  async getCurrent(user: User): Promise<Checkout> {
    const payments = await this.paymentService.findMany({
      is_active: true,
    });
    const carts = await this.cartService.getSelected(user);
    const address = await this.addressService.getAll(user);

    // const setting: object = await this.settingService.findByKey(
    //   'SETTING:SHIPPER',
    // );

    return {
      address,
      payments,
      expeditions: ['instant', 'regular', 'express', 'same-day'],
      carts,
    };
  }

  async shippingRates(payload: PricingCheckoutDto, user: User) {
    const { amount, weight, height, width, length } =
      await this.cartService.getSummarySelected(user);

    const address = await this.addressService.findOne({
      id: payload.address_id,
      user: { id: user.id },
    });
    if (!address) throw new BadRequestException('invalid Address');

    const data = {
      cod: false,
      for_order: true,
      item_value: amount,
      weight,
      height,
      width,
      length,
      destination: {
        area_id: address.destination.area_id,
        lat: address.destination.lat,
        lng: address.destination.lng,
        suburb_id: address.destination.suburb_id,
      },
      origin: {
        area_id: 4711,
        lat: '-6.2195686',
        lng: '106.8325872',
        suburb_id: 482,
      },
      limit: 100,
      page: 1,
      sort_by: ['final_price'],
    };

    const reslut = await this.shipperService.getPricing(
      data,
      payload.expedition_type,
    );

    const propertiesToDelete = [
      'weight',
      'volume',
      'volume_weight',
      'final_weight',
      'unit_price',
      'discount',
      'discount_value',
      'discounted_price',
      'liability_value',
      'base_price',
      'surcharge_fee',
      'heavy_duty_surcharge_fee',
      'fuel_surcharge_fee',
      'emergency_situation_surcharge_fee',
      'final_price',
      'insurance_applied',
      'currency',
    ];

    if (typeof reslut.pricings === 'object' && reslut.pricings !== null) {
      const obj = reslut.pricings;

      const app_key: string = process.env.APP_KEY || '';

      obj.forEach((obj: string) => {
        const hash = encrypt(
          `{
          "total_price": ${obj['total_price']}, 
          "insurance_fee": ${obj['insurance_fee']},
          "must_use_insurance": ${obj['must_use_insurance']} 
        }`,
          app_key,
        );

        // console.log(JSON.parse(decrypt(hash, APP_KEY)));

        propertiesToDelete.forEach((property: string) => {
          delete obj[property];
          obj['courier_hash'] = hash;
        });
      });

      return obj;
    } else {
      return [];
    }
  }

  // @Transaction
  async checkout(payload: CreateCheckoutDto, loginUser: User): Promise<any> {
    //validation
    const user = await this.userService.findOne({ id: loginUser.id });
    if (!user) throw new BadRequestException('invalid User');

    const app_key: string = process.env.APP_KEY || '';
    let courier: object;
    try {
      courier = JSON.parse(decrypt(payload.courier_hash, app_key));
      console.log(courier);
    } catch (error) {
      throw new BadRequestException('invalid courier hash');
    }

    // return courier;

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

    const { amount } = await this.cartService.getSummarySelected(user);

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
        invoice: ulid(),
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
      //end create order

      //create order payment
      let payment_action: object = {};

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
      } else if (payment.provider == PaymentProvider.XENDIT) {
        if (payment.group == PaymentGroup.VIRTUAL_ACCOUNT) {
          const payload = {
            bank_code: payment.code,
          } as XenditVirtualAccountPayload;
          const res = await this.xenditService.createVirtualAccount({
            external_id: order.invoice,
            expected_amount: order.total_amount,
            bank_code: payload.bank_code,
            name: 'Magner Care',
            is_closed: true,
          });
          payment_action = {
            bank_code: res?.bank_code,
            account_number: res?.account_number,
          };
        } else if (payment.group == PaymentGroup.QRIS) {
          const res = await this.xenditService.createQRCode({
            reference_id: order.invoice,
            amount: order.total_amount,
            type: 'DYNAMIC',
            currency: 'IDR',
          });
          payment_action = {
            type: res?.type,
            channel_code: res?.channel_code,
            qr_string: res?.qr_string,
          };
        }
      }

      await this.orderPaymentService.create({
        name: payment.name,
        provider: payment.provider,
        code: payment.code,
        fee: payment_fee,
        response: payment_action,
        order_amount: order.amount + order.shipping_fee,
        total_amount: order.total_amount,
        status:
          payment.provider == PaymentProvider.BALANCE
            ? PaymentStatus.PAID
            : PaymentStatus.PENDING,
        order,
      });
      //end create order payment

      //create shipping info
      await this.orderShippingService.create({
        cod: false,
        payload: {},
        use_insurance: true,
        order,
      });
      //end create shipping info

      //create order items
      const carts = await this.cartService.getSelected(user);
      carts.forEach(async (cart: CartInterface) => {
        await this.orderItemService.create({
          name: cart.name,
          price: cart.price,
          qty: cart.qty,
          note: cart.note,
          amount: cart.subtotal,
          weight: cart.weight,
          height: cart.height,
          width: cart.width,
          length: cart.length,
          reward: cart.reward,
          order,
          product: { id: cart.product_id },
        });
      });
      //end create order items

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
