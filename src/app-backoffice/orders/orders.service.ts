import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { Between, DataSource, Like, Repository } from 'typeorm';
import { OrderFilter } from './order.interface';
import {
  BalanceName,
  BalanceType,
  OrderStatus,
  PaymentStatus,
  RewardStatus,
} from 'src/enums';
import { OrderLog } from 'src/entities/order-log.entity';
import { ProductVariant } from 'src/entities/product-variant.entity';
import { Product } from 'src/entities/product.entity';
import { OrderPayment } from 'src/entities/order-payment.entity';
// import { BalanceService } from '../balance/balance.service';
import { OrderItem } from 'src/entities/order-item.entity';
import { ShipperService } from 'src/vendor/shipper/shipper.service';
import { OrderShipping } from 'src/entities/order-shipping.entity';
import { Reward } from 'src/entities/reward.entity';
import { BalanceService } from 'src/app-store/balance/balance.service';
import { WidgetTopAffiliateService } from '../widget-top-affiliate/widget-top-affiliate.service';

@Injectable()
export class OrdersService {
  private db = process.env.DB_PREFIX;
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(OrderShipping)
    private ordersShippingRepository: Repository<OrderShipping>,
    private readonly balanceService: BalanceService,
    private shipperService: ShipperService,
    private datasource: DataSource,
    private widgeTopAffiliateService: WidgetTopAffiliateService,
  ) {}

  async findManyWithPagination(
    filter: OrderFilter,
  ): Promise<[Order[], number]> {
    let startDate;
    let endDate;
    if (filter.created_at) {
      const parts = filter.created_at[0].toString().split(/[/\s:]+/);
      const parts2 = filter.created_at[1].toString().split(/[/\s:]+/);

      const formattedDate =
        parts[2] +
        '-' +
        parts[1] +
        '-' +
        parts[0] +
        ' ' +
        parts[3] +
        ':' +
        parts[4];

      const formattedDate2 =
        parts2[2] +
        '-' +
        parts2[1] +
        '-' +
        parts2[0] +
        ' ' +
        parts2[3] +
        ':' +
        parts2[4];

      startDate = formattedDate + ':00.000000';
      endDate = formattedDate2 + ':00.000000';
    }

    try {
      const [data, count] = await this.ordersRepository.findAndCount({
        skip: (filter.page - 1) * filter.limit,
        take: filter.limit,
        select: {
          user: { id: true, name: true, phone: true },
          payment: { name: true, status: true },
          shipping: {
            reference_id: true,
            is_cod: true,
            is_insurance: true,
            insurance_fee: true,
            fee: true,
            courier: {
              logistic_logo_url: true,
              logistic_name: true,
              rate_name: true,
            },
          },
        },
        relations: {
          payment: true,
          shipping: true,
          user: true,
        },
        where: {
          user: { name: Like(`%${filter.user ?? ''}%`) },
          invoice: Like(`%${filter.invoice ?? ''}%`),
          status: filter.status,
          audit_trail: {
            created_at: filter.created_at && Between(startDate, endDate),
          },
        },
        order: { id: 'desc' },
      });
      return [data, count];
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findOne(condition: EntityCondition<Order>): Promise<Order> {
    const order = await this.ordersRepository.findOne({
      where: condition,
      relations: {
        shipping: true,
        payment: true,
        order_items: true,
        order_logs: true,
      },
    });

    if (!order) {
      throw new BadRequestException('invalid order');
    }

    return order;
  }

  async updateStatus(order_id: number, status: OrderStatus): Promise<Order> {
    const queryRunner = this.datasource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = await queryRunner.manager.findOne(Order, {
        where: { id: order_id },
        relations: { user: true, payment: true, order_items: true },
        lock: { mode: 'pessimistic_write' },
      });

      if (!order) throw new Error('invalid order');

      const finals = [OrderStatus.COMPLETED, OrderStatus.CANCELED];

      if (finals.includes(order.status)) {
        throw new Error("can't update final status");
      }

      if (order.status == status) {
        throw new Error("can't update same status");
      }

      const user = order.user;

      if (status == OrderStatus.CANCELED) {
        order.order_items.forEach(async (order_item: OrderItem) => {
          const item = await queryRunner.manager.findOneOrFail(OrderItem, {
            where: { id: order_item.id },
            relations: { variant: true, product: true },
          });

          //add product stock
          if (item.variant) {
            const variant = await queryRunner.manager.findOneOrFail(
              ProductVariant,
              {
                where: { id: item.variant.id },
                lock: { mode: 'pessimistic_write' },
              },
            );
            variant.stock += item.qty;
            await queryRunner.manager.update(
              ProductVariant,
              { id: variant.id },
              { stock: variant.stock },
            );
          } else if (item.product) {
            const product = await queryRunner.manager.findOneOrFail(Product, {
              where: { id: item.product.id },
              lock: { mode: 'pessimistic_write' },
            });
            product.stock += item.qty;
            await queryRunner.manager.update(
              Product,
              { id: product.id },
              { stock: product.stock },
            );
          }
          //end add product stock

          //canceled reward
          await queryRunner.manager.update(
            Reward,
            { order_item: item.id },
            { status: RewardStatus.CANCELED },
          );
          //end cancled reward
        });

        //refund balance
        if (order.payment.status == PaymentStatus.PAID) {
          const reference = '#RF-' + order.id;
          await this.balanceService.mutation(
            {
              reference,
              type: BalanceType.CREDIT,
              name: BalanceName.ORDER_BALANCE,
              amount: order.total_amount - order.payment_fee,
              description: 'Refund Order #' + order.invoice,
            },
            user,
            queryRunner,
          );

          await queryRunner.manager.update(
            OrderPayment,
            { id: order.payment.id },
            { status: PaymentStatus.REFUND },
          );
        }
        //end refund balance
      } else if (status == OrderStatus.COMPLETED) {
        order.order_items.forEach(async (order_item: OrderItem) => {
          const item = await queryRunner.manager.findOneOrFail(OrderItem, {
            where: { id: order_item.id },
          });
          //pending reward
          await queryRunner.manager.update(
            Reward,
            { order_item: item.id },
            { status: RewardStatus.PENDING },
          );
          //end pending reward
        });
      }

      //log status
      await queryRunner.manager.insert(OrderLog, {
        status,
        description: this.getDescriptionByStatus(status),
        order,
      });

      //update status order
      order.status = status;
      const update = await queryRunner.manager.save(order);

      await queryRunner.commitTransaction();
      const thisPeriode = await this.widgeTopAffiliateService.findThisPeriode();
      if (thisPeriode != null)
        await this.widgeTopAffiliateService.updateSocketAffiliateData(
          thisPeriode,
        );

      return update;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException(error);
    } finally {
      await queryRunner.release();
    }
  }

  private getSummary(status: string, condition = '', date: Date[] = []) {
    let day_condition = 'AND DATE(updated_at) = CURDATE()';
    let date_condition = '';

    let startDate;
    let endDate;
    if (date) day_condition = '';

    if (date.length > 0) {
      const parts = date[0].toString().split(/[/\s:]+/);
      const parts2 = date[1].toString().split(/[/\s:]+/);

      const formattedDate =
        parts[2] +
        '-' +
        parts[1] +
        '-' +
        parts[0] +
        ' ' +
        parts[3] +
        ':' +
        parts[4];

      const formattedDate2 =
        parts2[2] +
        '-' +
        parts2[1] +
        '-' +
        parts2[0] +
        ' ' +
        parts2[3] +
        ':' +
        parts2[4];

      startDate = formattedDate + ':00.000000';
      endDate = formattedDate2 + ':00.000000';
      date_condition = `AND DATE(updated_at) >= '${startDate}' AND DATE(updated_at) <= '${endDate}'`;
      day_condition = '';
    }

    if (condition != '') {
      if (condition === 'today')
        day_condition = 'AND DATE(updated_at) = CURDATE()';
      if (condition === 'yesterday')
        day_condition =
          'AND DATE(updated_at) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)';
      if (condition === 'week')
        day_condition = 'AND YEARWEEK(updated_at, 1) = YEARWEEK(CURDATE(), 1)';
    }

    const query = `
     SELECT IFNULL(SUM(order.amount), 0) AS sum_total_amount,
             COUNT(order.id) AS count
      FROM ${this.db}.order
      WHERE status = '${status}'
      ${day_condition}
      ${date_condition};
    `;
    return this.ordersRepository.query(query);
  }

  async summary(condition: string, date: Date[] = []) {
    const completed = await this.getSummary('completed', condition, date);
    const pending = await this.getSummary('pending', condition, date);
    const newOrder = await this.getSummary('new', condition, date);
    const prepare = await this.getSummary('prepare', condition, date);
    const shipping = await this.getSummary('shipping', condition, date);
    const received = await this.getSummary('recieved', condition, date);
    const complaint = await this.getSummary('complaint', condition, date);
    const canceled = await this.getSummary('canceled', condition, date);

    const order = [
      {
        status: 'completed',
        count: completed[0].count,
        sum_total_amount: completed[0].sum_total_amount,
      },
      {
        status: 'new',
        count: newOrder[0].count,
        sum_total_amount: newOrder[0].sum_total_amount,
      },
      {
        status: 'pending',
        count: pending[0].count,
        sum_total_amount: pending[0].sum_total_amount,
      },
      {
        status: 'prepare',
        count: prepare[0].count,
        sum_total_amount: prepare[0].sum_total_amount,
      },
      {
        status: 'shipping',
        count: shipping[0].count,
        sum_total_amount: shipping[0].sum_total_amount,
      },
      {
        status: 'recieved',
        count: received[0].count,
        sum_total_amount: received[0].sum_total_amount,
      },
      {
        status: 'complaint',
        count: complaint[0].count,
        sum_total_amount: complaint[0].sum_total_amount,
      },
      {
        status: 'canceled',
        count: canceled[0].count,
        sum_total_amount: canceled[0].sum_total_amount,
      },
    ];

    return order;
  }

  async getShipperOrder(id: number) {
    const order = await this.findOne({ id });
    return this.shipperService.getOrder(order.invoice);
  }

  async createShipperOrder(id: number): Promise<OrderShipping> {
    const order = await this.findOne({ id });

    const {
      consignee,
      consigner,
      courier,
      is_cod,
      is_insurance,
      destination,
      origin,
    } = order.shipping;

    const items = order.order_items.map((item) => ({
      name: item.name,
      qty: item.qty,
      price: item.price,
    }));

    const { price, weight, height, width, length } = await this.calculateSum(
      order.order_items,
    );

    const payload = {
      consignee,
      consigner,
      courier: {
        cod: is_cod,
        rate_id: courier.rate_id,
        use_insurance: is_insurance,
      },
      external_id: order.invoice,
      coverage: 'domestic',
      payment_type: 'cash',
      destination,
      origin,
      package: {
        package_type: 2,
        items,
        price,
        height,
        length,
        weight: Number(weight.toFixed(4)),
        width,
      },
    };

    // return payload;

    const shipper = await this.shipperService.createOrder(payload);

    order.shipping.reference_id = shipper.order_id;
    return this.ordersShippingRepository.save(order.shipping);
  }

  calculateSum(orderItems: OrderItem[]) {
    return orderItems.reduce(
      (data, item) => {
        data.price += item.qty * item.price;
        data.weight += (item.qty * item.weight) / 1000;
        data.height += item.qty * item.height;
        data.width += item.qty * item.width;
        data.length += item.qty * item.length;
        return data;
      },
      { price: 0, weight: 0, height: 0, width: 0, length: 0 },
    );
  }

  private getDescriptionByStatus(status: OrderStatus) {
    return {
      [OrderStatus.PENDING]: 'Waiting for payment',
      [OrderStatus.NEW]: 'Payment successfully made',
      [OrderStatus.PREPARE]: 'Order being prepared',
      [OrderStatus.SHIPPING]: 'Order in transit to destination',
      [OrderStatus.RECIEVED]: 'Order received',
      [OrderStatus.COMPLAINT]: 'Order in complaint stage',
      [OrderStatus.COMPLETED]: 'Order completed',
      [OrderStatus.CANCELED]: 'Order canceled',
      default: `Status changed to ${status}.`,
    }[status];
  }
}
