import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';

import { User } from 'src/entities/user.entity';
import { Checkout, CourierData } from './checkout.interface';
import { CartService } from '../cart/cart.service';
import { DataSource, In, MoreThan, Not, QueryRunner } from 'typeorm';
import { UsersService } from '../user/users.service';
import { PaymentService } from '../payment/payment.service';
import { CreateCheckoutDto } from './dto/create-checkout.dto';
import {
  BalanceName,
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
import {
  XenditEWalletPayload,
  XenditVirtualAccountPayload,
} from 'src/vendor/xendit/intefaces';
import { ShipperService } from 'src/vendor/shipper/shipper.service';
import { ulid } from 'ulid';
import { PricingCheckoutDto } from './dto/pricing-checkout.dto';
// import { encrypt } from 'src/shared/utils/encryptor';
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
import { ShipperRateType } from 'src/vendor/shipper/shipper.enum';
import { Cart } from 'src/entities/cart.entity';
import { ErrorException } from 'src/shared/exceptions/error.exception';
import { DashboardNotification } from 'src/entities/dashboard-notification.entity';
import { SocketService } from 'src/socket/socket.service';
import { FlashSale } from 'src/entities/flash-sale.entity';
import { CoinEventType, CoinStatus } from 'src/enums/coin.enum';
import { Coin } from 'src/entities/coin.entity';
import { CoinService } from 'src/app-backoffice/coin/coin.service';
import { CoinSettings } from 'src/entities/coin-settings.entity';
import { CoinEvent } from 'src/entities/coin-event.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { MSGEVEN } from 'src/shared/constants/events/message';
import { CheckoutPaidEvent } from 'src/auth/events/chekcout-paid.event';
import { BrandService } from 'src/app-backoffice/brand/brand.service';

@Injectable()
export class CheckoutService {
  constructor(
    private readonly userService: UsersService,
    private eventEmitter: EventEmitter2,
    private readonly settingService: SettingService,
    private readonly addressService: AddressService,
    private readonly paymentService: PaymentService,
    private readonly cartService: CartService,
    private readonly balanceService: BalanceService,
    private readonly xenditService: XenditService,
    private readonly shipperService: ShipperService,
    private readonly referralService: ReferralService,
    private readonly notificationGateway: SocketService,
    private readonly coinService: CoinService,
    private readonly brandService: BrandService,
    private datasource: DataSource,
  ) {}

  async getCurrent(user: User): Promise<Checkout> {
    const payments = await this.paymentService.findMany({
      is_active: true,
      group: Not(In([PaymentGroup.CONVENIENCE_STORE])),
    });
    const carts = await this.cartService.getAll(user, true);
    const address = await this.addressService.getAll(user);

    const { expeditions } = await this.settingService.findByKey<ShipperSetting>(
      SETTING_SHIPPER,
    );
    const { amount } = await this.cartService.getSummarySelectedV2(user);

    return {
      summary: { amount },
      address,
      payments,
      expeditions,
      carts,
    };
  }

  async shippingRates(
    payload: PricingCheckoutDto,
    user: User,
  ): Promise<CourierData[]> {
    // const app_key: string = process.env.APP_KEY || '';

    const { amount, weight, height, width, length } =
      await this.cartService.getSummarySelectedV2(user);

    const { origin } = await this.settingService.findByKey<ShipperSetting>(
      SETTING_SHIPPER,
    );

    const address = await this.addressService.findOne({
      id: payload.address_id,
      user: { id: user.id },
    });
    if (!address) throw new BadRequestException('invalid Address');

    const countCart = await this.cartService.count({ user: { id: user.id } });
    if (!countCart) throw new BadRequestException('Carts is null');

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
    if (reslut.response && reslut.response.metadata.http_status_code == 400) {
      throw new ErrorException(reslut.response.metadata.errors);
    }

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
        const hash = `${payload.expedition_type}:${obj['rate']['id']}${
          obj['total_price']
        }${obj['insurance_fee']}${obj['must_use_insurance'] ? 1 : 0}`;

        propertiesToDelete.forEach((property: string) => {
          delete obj[property];
          obj['courier_hash'] = hash;
        });
      });
      const objFil = obj.filter(
        (item) =>
          item.logistic.code !== 'RBS' &&
          item.logistic.code !== 'JNT' &&
          item.logistic.code !== 'NIN',
      );

      return objFil;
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

  private getReferralCoinAmount(
    coinReferral: any,
    event_calculation_setting: CoinEvent[],
    cart?: CartInterface,
    isNotBundlingAmount?: number,
  ) {
    let referral_coin_amount: number | undefined;
    switch (event_calculation_setting[0].type) {
      case CoinEventType.BUNDLING:
        referral_coin_amount =
          cart && cart.coin_level
            ? cart.coin_level[`lvl${coinReferral.lvl}`] * cart.qty
            : undefined;
        break;
      case CoinEventType.ITEM:
        referral_coin_amount =
          cart && cart.coin_level && cart.minimum_item_calculation
            ? cart.coin_level[`lvl${coinReferral.lvl}`] *
              Math.floor(+cart.qty / +cart.minimum_item_calculation)
            : undefined;
        break;
      case CoinEventType.CHECKOUT:
        if (isNotBundlingAmount) {
          referral_coin_amount =
            event_calculation_setting[0].coin_level[`lvl0`] *
            Math.floor(
              +isNotBundlingAmount /
                +event_calculation_setting[0].minimum_checkout,
            );
        }
        break;
    }
    return Number(referral_coin_amount);
  }

  async calculation_condition(
    event_calculation_setting: CoinEvent[],
    queryRunner: QueryRunner,
    user: User,
    cart: CartInterface,
    item?: OrderItem,
    isCheckoutCalculationPayload?: {
      order: Order;
      isNotBundlingAmount: number;
    },
  ) {
    let user_coin_amount: number | undefined;
    if (cart && cart.coin_level) {
      switch (event_calculation_setting[0].type) {
        case CoinEventType.BUNDLING:
          user_coin_amount = cart.coin_level[`lvl0`] * cart.qty;
          break;
        case CoinEventType.ITEM:
          if (cart.minimum_item_calculation) {
            user_coin_amount =
              cart.coin_level[`lvl0`] *
              Math.floor(+cart.qty / +cart.minimum_item_calculation);
          }
          break;
      }
    }
    if (
      event_calculation_setting[0].type == CoinEventType.CHECKOUT &&
      isCheckoutCalculationPayload &&
      isCheckoutCalculationPayload.isNotBundlingAmount
    ) {
      user_coin_amount =
        event_calculation_setting[0].coin_level[`lvl0`] *
        Math.floor(
          +isCheckoutCalculationPayload.isNotBundlingAmount /
            +event_calculation_setting[0].minimum_checkout,
        );
    }

    const coin_referral = await this.coinService.rootTree(
      user.id,
      event_calculation_setting[0].margin_level,
    );
    if (
      event_calculation_setting &&
      event_calculation_setting.length > 0 &&
      event_calculation_setting[0].is_both == true &&
      event_calculation_setting[0].is_referral_only == false &&
      event_calculation_setting[0].is_user_only == false
    ) {
      coin_referral.forEach(async (coinReferral) => {
        const parent_user = await queryRunner.manager.findOne(User, {
          where: {
            id: coinReferral.id,
          },
        });

        await queryRunner.manager.insert(Coin, {
          level: coinReferral.lvl,
          amount: this.getReferralCoinAmount(
            coinReferral,
            event_calculation_setting,
            cart,
            isCheckoutCalculationPayload
              ? isCheckoutCalculationPayload.isNotBundlingAmount
              : undefined,
          ),
          order: isCheckoutCalculationPayload
            ? { id: isCheckoutCalculationPayload.order.id }
            : undefined,
          order_item: item ? { id: item?.id } : undefined,
          status: CoinStatus.PENDING,
          user: { id: parent_user?.id },
          user_referral: { id: user.id },
        });
      });

      await queryRunner.manager.insert(Coin, {
        level: 0,
        amount: user_coin_amount,
        order: isCheckoutCalculationPayload
          ? { id: isCheckoutCalculationPayload.order.id }
          : undefined,
        order_item: item ? { id: item?.id } : undefined,
        status: CoinStatus.PENDING,
        user: { id: user.id },
        user_referral: { id: user.id },
      });
    }
    if (
      event_calculation_setting &&
      event_calculation_setting.length > 0 &&
      event_calculation_setting[0].is_referral_only == true &&
      event_calculation_setting[0].is_both == false &&
      event_calculation_setting[0].is_user_only == false
    ) {
      coin_referral.forEach(async (coinReferral) => {
        //create point
        const parent_user = await queryRunner.manager.findOne(User, {
          where: {
            id: coinReferral.id,
          },
        });
        await queryRunner.manager.insert(Coin, {
          level: coinReferral.lvl,
          amount: this.getReferralCoinAmount(
            coinReferral,
            event_calculation_setting,
            cart,
            isCheckoutCalculationPayload
              ? isCheckoutCalculationPayload.isNotBundlingAmount
              : undefined,
          ),
          order: isCheckoutCalculationPayload
            ? { id: isCheckoutCalculationPayload.order.id }
            : undefined,
          order_item: item ? { id: item?.id } : undefined,
          status: CoinStatus.PENDING,
          user: { id: parent_user?.id },
          user_referral: { id: user.id },
        });
      });
    }

    if (
      event_calculation_setting &&
      event_calculation_setting.length > 0 &&
      event_calculation_setting[0].is_both == false &&
      event_calculation_setting[0].is_referral_only == false &&
      event_calculation_setting[0].is_user_only == true
    ) {
      await queryRunner.manager.insert(Coin, {
        level: 0,
        amount: user_coin_amount,
        order: isCheckoutCalculationPayload
          ? { id: isCheckoutCalculationPayload.order.id }
          : undefined,
        order_item: item ? { id: item?.id } : undefined,
        status: CoinStatus.PENDING,
        user: { id: user.id },
        user_referral: { id: user.id },
      });
    }
  }

  async checkout(payload: CreateCheckoutDto, auth: User): Promise<object> {
    let courier: any;

    const order_items: OrderItem[] = [];

    const brand = await this.brandService.findOne({
      id: 1,
    });
    if (!brand?.reward)
      throw new NotFoundException(`Reward ${brand?.name} not yet set`);

    //validation
    const user = await this.userService.findOne({ id: auth.id });
    if (!user) throw new BadRequestException('invalid User');

    if (payload.courier_hash === 'manual:GGWPJUMPER') {
      courier = {
        logistic: {
          id: 1,
          name: 'Magnercare',
          logo_url: `assets/icons/IconBrand.png`,
          code: 'ADT',
          company_name: 'PT Magner International Group',
        },
        rate: {
          id: 4,
          name: 'Ambil Di Tempat',
          type: 'Manual',
          description: 'Ambil Di Tempat',
          full_description: '',
          is_hubless: true,
          is_drop_off: false,
        },
        min_day: 2,
        max_day: 3,
        total_price: 0,
        insurance_fee: 0,
        must_use_insurance: false,
        courier_hash: 'manual:GGWPJUMPER',
      };
    } else {
      const courierData = await this.shippingRates(
        {
          address_id: payload.address_id,
          expedition_type: payload.courier_hash.split(
            ':',
          )[0] as ShipperRateType,
        },
        auth,
      );

      courier = courierData.find(
        (data) => data.courier_hash === payload.courier_hash,
      );
      if (!courier) {
        throw new BadRequestException('invalid courier hash');
      }

      if (
        courier.must_use_insurance == true &&
        payload.use_insurance == false
      ) {
        throw new BadRequestException('Must use insurance');
      }
    }

    const address = await this.addressService.findOne({
      id: payload.address_id,
      user: { id: user.id },
    });
    if (!address) throw new BadRequestException('invalid Address');

    const { amount } = await this.cartService.getSummarySelectedV2(user);

    let shipping_fee: number;
    if (payload.use_insurance && payload.courier_hash != 'manual:GGWPJUMPER') {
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

    const payment_fee = Number(
      (
        await this.paymentService.getFee(amount + shipping_fee, payment)
      ).toFixed(),
    );

    const total_amount = amount + shipping_fee + payment_fee;

    if (payment.provider == PaymentProvider.BALANCE)
      if (total_amount > user.order_balance)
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

      const coin_settings = await queryRunner.manager.findOne(CoinSettings, {
        where: { expired_at: MoreThan(new Date()), is_active: true },
        lock: { mode: 'pessimistic_write' },
        relations: { coin_event: true },
      });

      const checkout_calculation_setting: CoinEvent[] | undefined =
        coin_settings?.coin_event.filter(
          (value) => value.type == CoinEventType.CHECKOUT,
        );

      const bundling_calculation_setting: CoinEvent[] | undefined =
        coin_settings?.coin_event.filter(
          (value) => value.type == CoinEventType.BUNDLING,
        );

      const item_calculation_setting: CoinEvent[] | undefined =
        coin_settings?.coin_event.filter(
          (value) => value.type == CoinEventType.ITEM,
        );

      let isItemCalculation: number | undefined;

      //end create order
      await Promise.all(
        carts.map(async (cart: CartInterface) => {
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
            if (variant.stock < 0) {
              await queryRunner.rollbackTransaction();
              throw new ErrorException({
                message: 'out of stock',
              });
            }
            await queryRunner.manager.update(
              ProductVariant,
              { id: variant.id },
              { stock: variant.stock },
            );
          } else if (cart.flash_sale != null) {
            const flash_sale = await queryRunner.manager.findOneOrFail(
              FlashSale,
              {
                where: { id: cart.flash_sale.id },
              },
            );

            flash_sale.margin_stock -= cart.qty;
            if (flash_sale.margin_stock < 0) {
              await queryRunner.rollbackTransaction();
              throw new ErrorException({
                message: 'out of stock',
              });
            }
            await queryRunner.manager.update(
              FlashSale,
              { id: flash_sale.id },
              { margin_stock: flash_sale.margin_stock },
            );

            const product = await queryRunner.manager.findOneOrFail(Product, {
              where: { id: cart.product_id },
              lock: { mode: 'pessimistic_write' },
              relations: ['flash_sale'],
            });

            product.stock -= cart.qty;
            if (product.stock < 0) {
              await queryRunner.rollbackTransaction();
              throw new ErrorException({
                message: 'out of stock',
              });
            }
            await queryRunner.manager.update(
              Product,
              { id: product.id },
              { stock: product.stock },
            );
          } else {
            const product = await queryRunner.manager.findOneOrFail(Product, {
              where: { id: cart.product_id },
              lock: { mode: 'pessimistic_write' },
              relations: ['flash_sale'],
            });

            product.stock -= cart.qty;
            if (product.stock < 0) {
              await queryRunner.rollbackTransaction();
              throw new ErrorException({
                message: 'out of stock',
              });
            }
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

          order_items.push(item);
          //end create order items

          //referral depth level, default 20
          const referral = await this.referralService.rootTree(
            user.id,
            Object.values(item.reward).length,
          );

          referral.forEach(async (referral) => {
            //create reward
            if (item.reward['lvl' + referral.lvl]) {
              const parent_user = await queryRunner.manager.findOne(User, {
                where: {
                  id: referral.id,
                },
              });

              await queryRunner.manager.insert(Reward, {
                level: referral.lvl,
                amount: (item.amount * item.reward['lvl' + referral.lvl]) / 100,
                order_item: item,
                status: RewardStatus.NEW,
                user: { id: parent_user?.id },
                user_referral: { id: user.id },
              });
            }
          });
          //end create reward

          if (
            coin_settings &&
            cart.bundling != null &&
            coin_settings.is_bundling_calculate == true &&
            bundling_calculation_setting &&
            bundling_calculation_setting.length > 0
          ) {
            await this.calculation_condition(
              bundling_calculation_setting,
              queryRunner,
              user,
              cart,
              item,
            );
          }

          if (
            coin_settings &&
            cart.minimum_item_calculation != null &&
            cart.minimum_item_calculation <= cart.qty &&
            coin_settings.is_item_calculate === true &&
            item_calculation_setting &&
            item_calculation_setting.length > 0
          ) {
            if (cart.qty % cart.minimum_item_calculation === 0) {
              isItemCalculation = cart.qty * cart.price;
            } else {
              isItemCalculation =
                Math.floor(cart.qty / cart.minimum_item_calculation) *
                cart.minimum_item_calculation *
                cart.price;
            }
            await this.calculation_condition(
              item_calculation_setting,
              queryRunner,
              user,
              cart,
              item,
            );
          }
        }),
      );

      const isNotBundling = carts.filter((cart) => cart.bundling == null);

      let isNotBundlingAmount = isNotBundling.reduce(
        (accumulator, cart: CartInterface) => {
          return +accumulator + +cart.subtotal;
        },
        0,
      );

      if (isItemCalculation != undefined) {
        isNotBundlingAmount = isNotBundlingAmount - isItemCalculation;
      }

      if (
        coin_settings &&
        checkout_calculation_setting &&
        checkout_calculation_setting.length > 0 &&
        coin_settings.is_checkout_calculate == true &&
        isNotBundling.length > 0
      ) {
        if (
          +Math.floor(isNotBundlingAmount) >=
          +checkout_calculation_setting[0].minimum_checkout
        ) {
          await this.calculation_condition(
            checkout_calculation_setting,
            queryRunner,
            user,
            carts[0],
            undefined,
            { order, isNotBundlingAmount },
          );
          // if (
          //   checkout_calculation_setting &&
          //   checkout_calculation_setting.length > 0 &&
          //   checkout_calculation_setting[0].is_both == true &&
          //   checkout_calculation_setting[0].is_user_only == false &&
          //   checkout_calculation_setting[0].is_referral_only == false
          // ) {
          //   await queryRunner.manager.insert(Coin, {
          //     level: 0,
          //     amount:
          //       checkout_calculation_setting[0].coin_level[`lvl0`] *
          //       Math.floor(
          //         +isNotBundlingAmount /
          //           +checkout_calculation_setting[0].minimum_checkout,
          //       ),
          //     order: { id: order.id },
          //     status: CoinStatus.PENDING,
          //     user: { id: user.id },
          //     user_referral: { id: user.id },
          //   });
          //   const coin_referral = await this.coinService.rootTree(
          //     user.id,
          //     checkout_calculation_setting[0].margin_level,
          //   );
          //   coin_referral.forEach(async (coinReferral) => {
          //     //create point
          //     const parent_user = await queryRunner.manager.findOne(User, {
          //       where: {
          //         id: coinReferral.id,
          //       },
          //     });
          //     await queryRunner.manager.insert(Coin, {
          //       level: coinReferral.lvl,
          //       amount:
          //         checkout_calculation_setting[0].coin_level[
          //           `lvl${coinReferral.lvl}`
          //         ] *
          //         Math.floor(
          //           +isNotBundlingAmount /
          //             +checkout_calculation_setting[0].minimum_checkout,
          //         ),
          //       order: { id: order.id },
          //       status: CoinStatus.PENDING,
          //       user: { id: parent_user?.id },
          //       user_referral: { id: user.id },
          //     });
          //   });
          // }
          // if (
          //   checkout_calculation_setting &&
          //   checkout_calculation_setting.length > 0 &&
          //   checkout_calculation_setting[0].is_both == false &&
          //   checkout_calculation_setting[0].is_user_only == true &&
          //   checkout_calculation_setting[0].is_referral_only == false
          // ) {
          //   await queryRunner.manager.insert(Coin, {
          //     level: 0,
          //     amount:
          //       coin_settings.coin_event[0].coin_level[`lvl0`] *
          //       Math.floor(
          //         +isNotBundlingAmount /
          //           +coin_settings.coin_event[0].minimum_checkout,
          //       ),
          //     order: { id: order.id },
          //     status: CoinStatus.PENDING,
          //     user: { id: user.id },
          //     user_referral: { id: user.id },
          //   });
          // }
          // if (
          //   checkout_calculation_setting &&
          //   checkout_calculation_setting.length > 0 &&
          //   checkout_calculation_setting[0].is_both == false &&
          //   checkout_calculation_setting[0].is_user_only == false &&
          //   checkout_calculation_setting[0].is_referral_only == true
          // ) {
          //   const coin_referral = await this.coinService.rootTree(
          //     user.id,
          //     checkout_calculation_setting[0].margin_level,
          //   );
          //   coin_referral.forEach(async (coinReferral) => {
          //     //create point
          //     const parent_user = await queryRunner.manager.findOne(User, {
          //       where: {
          //         id: coinReferral.id,
          //       },
          //     });
          //     await queryRunner.manager.insert(Coin, {
          //       level: coinReferral.lvl,
          //       amount:
          //         checkout_calculation_setting[0].coin_level[
          //           `lvl${coinReferral.lvl}`
          //         ] *
          //         Math.floor(
          //           +isNotBundlingAmount /
          //             +checkout_calculation_setting[0].minimum_checkout,
          //         ),
          //       order: { id: order.id },
          //       status: CoinStatus.PENDING,
          //       user: { id: parent_user?.id },
          //       user_referral: { id: user.id },
          //     });
          //   });
          // }
        }
      }

      const currentDate = new Date();
      const expiredDate = new Date(currentDate);
      expiredDate.setDate(new Date().getDate() + 1);
      const formattedExpiredDate = expiredDate.toISOString();

      let payment_action: object = {};
      if (payment.provider == PaymentProvider.BALANCE) {
        const reference = '#PO-' + order.id;
        await this.balanceService.mutation(
          {
            reference,
            type: BalanceType.DEBIT,
            name: BalanceName.ORDER_BALANCE,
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
            is_single_use: true,
            name: 'Magner Care',
            is_closed: true,
            expiration_date: formattedExpiredDate,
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
            expires_at: formattedExpiredDate,
          });
          payment_action = {
            id: res?.id,
            type: res?.type,
            channel_code: res?.channel_code,
            qr_string: res?.qr_string,
          };
        } else if (payment.group == PaymentGroup.E_WALLET) {
          const ewallet_payload = {
            channel_code: payment.code,
          } as XenditEWalletPayload;
          const post_payload: XenditEWalletPayload = {
            reference_id: order.invoice,
            currency: 'IDR',
            amount: order.total_amount,
            checkout_method: 'ONE_TIME_PAYMENT',
            channel_code: ewallet_payload.channel_code,
            channel_properties: {
              success_redirect_url: `${process.env.FRONTEND_DOMAIN}/checkout/${order.invoice}`,
              mobile_number: payload.phone_number ? payload.phone_number : '',
            },
          };
          if (payment.code != 'ID_OVO') {
            delete post_payload.channel_properties.mobile_number;
          }
          const res = await this.xenditService.createEWallet(post_payload);
          payment_action = {
            id: res?.id,
            desktop_web_checkout_url: res?.actions?.desktop_web_checkout_url,
            mobile_web_checkout_url: res?.actions?.mobile_web_checkout_url,
            mobile_deeplink_checkout_url:
              res?.actions?.mobile_deeplink_checkout_url,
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
        expired_at: expiredDate,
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
        consigner,
        consignee: {
          name: address.receiver,
          phone_number: address.phone,
        },
        origin,
        destination: address.destination,
        courier: {
          logistic_logo_url: courier.logistic.logo_url,
          logistic_name: courier.logistic.name,
          rate_id: courier.rate.id,
          rate_name: courier.rate.name,
          rate_type: courier.rate.type,
          min_day: courier.min_day,
          max_day: courier.max_day,
        },
        is_insurance: payload.use_insurance,
        fee: courier.total_price,
        insurance_fee: courier.insurance_fee,
        order,
        note: payload.shipping_note,
      });
      //end create shipping info

      //create new order notification
      if (payment.code == 'BALANCE') {
        await queryRunner.manager.insert(DashboardNotification, {
          is_read: false,
          type: 'order',
          status: 'new',
          order: order,
        });
      }

      if (payment.code != 'BALANCE') {
        await queryRunner.manager.insert(DashboardNotification, {
          is_read: false,
          type: 'order',
          status: 'pending',
          order: order,
        });
      }

      //delete all cart
      await queryRunner.manager.delete(Cart, { user: { id: user.id } });
      // queryRunner.rollbackTransaction();
      // throw new InternalServerErrorException('checkout transaction error');

      await queryRunner.commitTransaction();

      if (payment.code == 'BALANCE') {
        this.notificationGateway.server.emit('OrderNotification', {
          notification: 'New Order',
          content: order,
        });

        this.eventEmitter.emit(
          MSGEVEN.CHECKOUT_PAID,
          new CheckoutPaidEvent(user, order_items, {
            invoice: order.invoice,
            payment_fee,
            shipping_fee,
            amount,
            total_amount: total_amount,
          }),
        );
      }

      return { invoice: order.invoice };
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException('checkout transaction error');
    } finally {
      await queryRunner.release();
    }
  }
}
