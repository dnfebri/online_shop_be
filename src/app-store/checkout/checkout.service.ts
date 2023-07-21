import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';

import { User } from 'src/entities/user.entity';
import { Checkout } from './checkout.interface';
import { CartService } from '../cart/cart.service';
import { DataSource } from 'typeorm';
import { UsersService } from '../user/users.service';
import { PaymentService } from '../payment/payment.service';
import { CreateCheckoutDto } from './dto/create-checkout.dto';
import {
  BalanceType,
  OrderStatus,
  PaymentGroup,
  PaymentProvider,
  PaymentStatus,
  RewardStatus,
} from 'src/enums';
import { BalanceService } from '../balance/balance.service';
import { AddressService } from '../address/address.service';
import { SettingService } from 'src/core/setting/setting.service';
import { CartInterface } from '../cart/cart.interface';
import { XenditService } from 'src/vendor/xendit/xendit.service';
import { XenditVirtualAccountPayload } from 'src/vendor/xendit/intefaces';
import { ShipperService } from 'src/vendor/shipper/shipper.service';
import { ulid } from 'ulid';
import { PricingCheckoutDto } from './dto/pricing-checkout.dto';
import { decrypt, encrypt } from 'src/shared/utils/encryptor';
import { Order } from 'src/entities/order.entity';
import { OrderItem } from 'src/entities/order-item.entity';
import { ReferralService } from '../referral/referral.service';
import { Reward } from 'src/entities/reward.entity';
import { OrderPayment } from 'src/entities/order-payment.entity';
import { OrderShipping } from 'src/entities/order-shipping.entity';
import { SETTING_SHIPPER } from 'src/shared/constants';
import { ShipperSetting } from 'src/vendor/shipper/shipper.interface';
import { Product } from 'src/entities/product.entity';
import { ProductVariant } from 'src/entities/product-variant.entity';
import { OrderLog } from 'src/entities/order-log.entity';

@Injectable()
export class CheckoutService {
  constructor(
    private readonly userService: UsersService,
    private readonly settingService: SettingService,
    private readonly addressService: AddressService,
    private readonly paymentService: PaymentService,
    private readonly cartService: CartService,
    private readonly balanceService: BalanceService,
    private readonly xenditService: XenditService,
    private readonly shipperService: ShipperService,
    private readonly referralService: ReferralService,
    private datasource: DataSource,
  ) {}

  async getCurrent(user: User): Promise<Checkout> {
    const payments = await this.paymentService.findMany({
      is_active: true,
    });
    const carts = await this.cartService.getAll(user, true);
    const address = await this.addressService.getAll(user);

    const { expeditions } = await this.settingService.findByKey<ShipperSetting>(
      SETTING_SHIPPER,
    );
    const { amount } = await this.cartService.getSummarySelected(user);

    return {
      summary: { amount },
      address,
      payments,
      expeditions,
      carts,
    };
  }

  async shippingRates(payload: PricingCheckoutDto, user: User) {
    const app_key: string = process.env.APP_KEY || '';

    const { amount, weight, height, width, length } =
      await this.cartService.getSummarySelected(user);

    const { origin } = await this.settingService.findByKey<ShipperSetting>(
      SETTING_SHIPPER,
    );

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
      origin,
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

      obj.forEach((obj: string) => {
        const hash = encrypt(
          `{
            "rate_id":${obj['rate']['id']},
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

  //please comment (delete cart) on checkout
  async test(payload: CreateCheckoutDto, auth: User): Promise<void> {
    for (let i = 0; i < 100; i++) {
      await this.checkout(payload, auth);
    }
  }

  async checkout(payload: CreateCheckoutDto, auth: User): Promise<object> {
    //validation
    const user = await this.userService.findOne({ id: auth.id });
    if (!user) throw new BadRequestException('invalid User');

    let courier: {
      rate_id: number;
      total_price: number;
      insurance_fee: number;
      must_use_insurance: boolean;
    };
    try {
      courier = JSON.parse(
        decrypt(payload.courier_hash, process.env.APP_KEY || ''),
      );
    } catch (error) {
      throw new BadRequestException('invalid courier hash');
    }

    const address = await this.addressService.findOne({
      id: payload.address_id,
      user: { id: user.id },
    });
    if (!address) throw new BadRequestException('invalid Address');

    const countCart = await this.cartService.count({ user: { id: user.id } });
    if (!countCart) throw new BadRequestException('Carts is null');

    const { amount } = await this.cartService.getSummarySelected(user);

    let shipping_fee: number;

    if (courier.must_use_insurance) payload.use_insurance = true;

    if (payload.use_insurance) {
      shipping_fee = courier.total_price + courier.insurance_fee;
    } else {
      shipping_fee = courier.total_price;
    }

    const payment = await this.paymentService.findOne({
      id: payload.payment_id,
    });
    if (!payment) {
      throw new BadRequestException('invalid Payment');
    } else if (amount + shipping_fee > payment.max_amount) {
      throw new BadRequestException(
        `The selected payment method is a maximum ${payment.max_amount}`,
      );
    } else if (amount + shipping_fee < payment.min_amount) {
      throw new BadRequestException(
        `The selected payment method is a minimum ${payment.min_amount}`,
      );
    }

    const payment_fee = await this.paymentService.getFee(
      amount + shipping_fee,
      payment,
    );

    const total_amount = amount + shipping_fee + payment_fee;

    if (payment.provider == PaymentProvider.BALANCE)
      if (total_amount > user.balance)
        throw new BadRequestException('Insufficient balance');
    //end validation

    const carts = await this.cartService.getAll(user, true, true);

    const queryRunner = this.datasource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      //create order
      const order = await queryRunner.manager.save(
        queryRunner.manager.create(Order, {
          invoice: ulid(),
          payment_fee,
          shipping_fee,
          amount,
          total_amount,
          status:
            payment.provider == PaymentProvider.BALANCE
              ? OrderStatus.NEW
              : OrderStatus.PENDING,
          user,
        }),
      );

      await queryRunner.manager.insert(OrderLog, {
        status: order.status,
        description:
          order.status == OrderStatus.NEW
            ? 'Payment successfully made'
            : 'Waiting for payment',
        order,
      });
      //end create order

      carts.forEach(async (cart: CartInterface) => {
        //reduce product stock
        if (cart.variant_id) {
          const variant = await queryRunner.manager.findOneOrFail(
            ProductVariant,
            {
              where: { id: cart.variant_id },
              lock: { mode: 'pessimistic_write' },
            },
          );
          variant.stock -= cart.qty;
          if (variant.stock < 0) throw new Error('out of stock');
          await queryRunner.manager.update(
            ProductVariant,
            { id: variant.id },
            { stock: variant.stock },
          );
        } else {
          const product = await queryRunner.manager.findOneOrFail(Product, {
            where: { id: cart.variant_id },
            lock: { mode: 'pessimistic_write' },
          });
          product.stock -= cart.qty;
          if (product.stock < 0) throw new Error('out of stock');
          await queryRunner.manager.update(
            Product,
            { id: product.id },
            { stock: product.stock },
          );
        }
        //end reduce product stock

        //create order items
        const item = await queryRunner.manager.save(
          queryRunner.manager.create(OrderItem, {
            img: cart.img,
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
            variant: { id: cart.variant_id },
          }),
        );
        //end create order items

        //referral depth level, default 5
        const referral = await this.referralService.rootTree(
          user.referral_code,
        );

        referral.forEach(async (referral) => {
          //create reward
          if (item.reward['lvl' + referral.level]) {
            const parent_user = await queryRunner.manager.findOne(User, {
              where: {
                referral_code: referral.code,
              },
            });

            await queryRunner.manager.insert(Reward, {
              level: referral.level,
              amount: (item.amount * item.reward['lvl' + referral.level]) / 100,
              order_item: item,
              status: RewardStatus.NEW,
              user: { id: parent_user?.id },
              user_referral: { id: user.id },
            });
          }
          //end create reward
        });
      });

      let payment_action: object = {};
      if (payment.provider == PaymentProvider.BALANCE) {
        const reference = '#PO-' + order.id;
        await this.balanceService.mutation(
          {
            reference,
            type: BalanceType.DEBIT,
            amount: order.total_amount,
            description: 'Purchase Order #' + order.invoice,
          },
          user,
          queryRunner,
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

      //create order payment
      await queryRunner.manager.insert(OrderPayment, {
        name: payment.name,
        provider: payment.provider,
        code: payment.code,
        fee: payment_fee,
        action: payment_action,
        status:
          payment.provider == PaymentProvider.BALANCE
            ? PaymentStatus.PAID
            : PaymentStatus.PENDING,
        order,
      });
      //end create order payment

      //create shipping info
      const { origin, consigner } =
        await this.settingService.findByKey<ShipperSetting>(SETTING_SHIPPER);

      await queryRunner.manager.insert(OrderShipping, {
        is_cod: false,
        payload: {
          consignee: {
            name: address.receiver,
            phone_number: address.phone,
          },
          consigner,
          courier: {
            cod: false,
            rate_id: courier.rate_id,
            use_insurance: payload.use_insurance,
          },
          origin,
          destination: {
            address: address.destination.address,
            area_id: address.destination.area_id,
            lat: address.destination.lat,
            lng: address.destination.lng,
            direction: address.destination.direction,
          },
          coverage: 'domestic',
          external_id: order.invoice,
          payment_type: 'postpay',
        },
        is_insurance: payload.use_insurance,
        fee: courier.total_price,
        insurance_fee: courier.insurance_fee,
        order,
      });
      //end create shipping info

      //delete all cart
      // await queryRunner.manager.delete(Cart, { user: { id: user.id } });

      await queryRunner.commitTransaction();

      return { invoice: order.invoice };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      console.error('checkout:', error);
      throw new InternalServerErrorException('checkout transaction error');
    } finally {
      await queryRunner.release();
    }
  }
}
