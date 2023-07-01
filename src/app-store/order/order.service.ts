import {
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from 'src/entities/order.entity';
import { Repository } from 'typeorm';
import { CreateOrderDto } from './dto/order-create.dto';
import { OrderStatus, PaymentStatus } from 'src/enums';
import { OrderLog } from 'src/entities/order-log.entity';
import { OrderPaymentService } from '../order-payment/order-payment.service';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderLog)
    private orderLogRepository: Repository<OrderLog>,
    private orderPaymentRepository: OrderPaymentService,
  ) {}

  create(payload: CreateOrderDto): Promise<Order> {
    return this.orderRepository.save(this.orderRepository.create(payload));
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
