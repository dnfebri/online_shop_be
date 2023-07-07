import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { Repository } from 'typeorm';
import { OrderStatus, PaymentStatus } from 'src/enums';
import { OrderLog } from 'src/entities/order-log.entity';
import { OrderPaymentService } from '../order-payment/order-payment.service';
import { NullableType } from 'src/shared/types/nullable.type';
import { User } from 'src/entities/user.entity';
import { ShipperService } from 'src/vendor/shipper/shipper.service';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderLog)
    private orderLogRepository: Repository<OrderLog>,
    private orderPaymentRepository: OrderPaymentService,
    private shipperService: ShipperService,
  ) {}

  async findAll(
    option: {
      limit: number;
      page: number;
      invoice?: string;
      status?: OrderStatus;
    },
    auth: User,
  ): Promise<[Order[], number]> {
    const [data, count] = await this.orderRepository.findAndCount({
      skip: (option.page - 1) * option.limit,
      take: option.limit,
      where: {
        invoice: option.invoice,
        status: option.status,
        user: { id: auth.id },
      },
      order: { id: 'DESC' },
      relations: { order_items: true },
    });

    return [data, count];
  }

  async tracking(invoice: string, auth: User) {
    const order = await this.orderRepository.findOne({
      where: {
        invoice: invoice,
        user: { id: auth.id },
      },
    });

    if (!order) throw new BadRequestException('Order not found');

    try {
      const { trackings } = await this.shipperService.getOrder(order.invoice);
      return trackings.map((item: any) => {
        const { shipper_status } = item;
        return { status: shipper_status };
      });
    } catch (error) {
      throw new BadRequestException('Data not found');
    }
  }

  async findOneByInvoice(
    invoice: string,
    auth: User,
  ): Promise<NullableType<Order>> {
    return await this.orderRepository.findOne({
      where: {
        invoice: invoice,
        user: { id: auth.id },
      },
      relations: {
        order_items: true,
        order_logs: true,
        payment: true,
        shipping: true,
      },
    });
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

  async updateStatus(
    invoiceId: string,
    status: OrderStatus,
    webhookPayload?: object,
  ) {
    const isWebhook = webhookPayload !== undefined;
    try {
      const order = await this.orderRepository.findOne({
        where: {
          invoice: invoiceId,
        },
      });

      if (!order) {
        throw new NotFoundException('Transaction not found');
      }

      if (order.status === status) {
        return;
      }

      if (order.status === OrderStatus.CANCELED) {
        throw new UnprocessableEntityException(
          'Transaction is already canceled',
        );
      }

      if (order.status === OrderStatus.RECIEVED) {
        throw new UnprocessableEntityException(
          'Transaction is already Received',
        );
      }

      order.status = status;
      await order.save();

      await this.orderPaymentRepository.updateStatus(
        order.payment.id,
        isWebhook ? PaymentStatus.PAID : PaymentStatus.EXPIRED,
        webhookPayload ?? {},
      );

      await this.orderLogRepository.insert({
        status,
        description: this.getDescriptionByStatus(status),
        order,
      });
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException(
        'Something went wrong when updating the status',
      );
    }
  }
}
