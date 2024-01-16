import {
  BadRequestException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { CheckoutPaidEvent } from 'src/auth/events';
import { DashboardNotification } from 'src/entities/dashboard-notification.entity';
import { OrderLog } from 'src/entities/order-log.entity';
import { OrderPayment } from 'src/entities/order-payment.entity';
import { OrderShipping } from 'src/entities/order-shipping.entity';
import { Order } from 'src/entities/order.entity';
import { OrderStatus, PaymentStatus } from 'src/enums';
import { MSGEVEN } from 'src/shared/constants/events/message';
import { SocketService } from 'src/socket/socket.service';
import { ShipperCallback } from 'src/vendor/shipper/shipper.interface';
import { ShipperService } from 'src/vendor/shipper/shipper.service';
import {
  XenditQRCodePayment,
  XenditQRCodeRefund,
  XenditVirtualAccountPayment,
} from 'src/vendor/xendit/intefaces';
import { XenditEWalletEvent } from 'src/vendor/xendit/intefaces/ewallet.interface';
import { XenditQRCodeEvent } from 'src/vendor/xendit/intefaces/qrcode.interface';
import { XenditService } from 'src/vendor/xendit/xendit.service';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class WebhookService {
  constructor(
    @InjectRepository(OrderPayment)
    private orderPaymentRepository: Repository<OrderPayment>,
    private datasource: DataSource,
    private shipperService: ShipperService,
    private notificationGateway: SocketService,
    private eventEmitter: EventEmitter2,
  ) {}

  async handleXenditQRCode(
    payload: XenditQRCodeEvent<XenditQRCodePayment | XenditQRCodeRefund>,
  ): Promise<void> {
    switch (payload.event) {
      case 'qr.payment':
        if (XenditService.isXenditQRCodePayment(payload.data)) {
          if (payload.data.status === 'SUCCEEDED')
            await this.paid(payload.data.reference_id, payload.data);
          break;
        }
      case 'qr.refund':
        if (XenditService.isXenditQRCodeRefund(payload.data)) {
          //qrpy is from id qrstring what to set in reference
          await this.refund(payload.data.qrpy_id, payload.data);
          break;
        }
    }
  }

  async handleXenditVA(payload: XenditVirtualAccountPayment): Promise<void> {
    if (payload?.callback_virtual_account_id) {
      await this.paid(payload.external_id, payload);
    }
  }

  async handleShipper(payload: ShipperCallback): Promise<void> {
    const queryRunner = this.datasource.createQueryRunner();

    if (
      payload.internal_status.code == 2000 ||
      payload.internal_status.code == 3000 ||
      payload.internal_status.code == 2010
    ) {
      await queryRunner.connect();
      await queryRunner.startTransaction();

      try {
        const order = await queryRunner.manager.findOne(Order, {
          where: { invoice: payload.external_id },
          relations: { user: true, payment: true, order_items: true },
          lock: { mode: 'pessimistic_write' },
        });

        if (!order) throw new Error('invalid order');

        //only order with stathus shipping will be update
        if (order.status != OrderStatus.SHIPPING) {
          throw new Error('Invalid order status');
        }

        //update order status
        order.status = OrderStatus.RECIEVED;
        await queryRunner.manager.save(order);

        //log order status
        await queryRunner.manager.insert(OrderLog, {
          status: order.status,
          description: 'Order received',
          order,
        });

        //create shipping logs
        const { trackings } = await this.shipperService.getOrder(order.invoice);
        const tracking_logs = trackings.map((item: any) => {
          const { shipper_status } = item;
          return { status: shipper_status };
        });
        await queryRunner.manager.update(
          OrderShipping,
          { order: { id: order.id } },
          { tracking_logs },
        );

        await queryRunner.commitTransaction();
      } catch (error) {
        await queryRunner.rollbackTransaction();
        throw new InternalServerErrorException('transaction error');
      } finally {
        await queryRunner.release();
      }
    }
  }

  async handleXenditEWallet(payload: XenditEWalletEvent): Promise<void> {
    switch (payload.event) {
      case 'ewallet.capture':
        await this.paid(String(payload.data?.reference_id), payload.data);
        break;
      case 'ewallet.refund':
        await this.refund(String(payload.data?.reference_id), payload.data);
      case 'ewallet.void':
        //void case
        break;
    }
  }

  private async paid(invoice: string, payload: any) {
    const queryRunner = this.datasource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const order = await queryRunner.manager.findOne(Order, {
        where: { invoice },
        relations: { user: true, payment: true, order_items: true },
        lock: { mode: 'pessimistic_write' },
      });

      if (!order) throw new Error('invalid order');

      //only order with stathus pending will be update
      if (order.status != OrderStatus.PENDING) {
        throw new Error('Invalid order status');
      }

      //update payment status
      const payment = order.payment;
      payment.status = PaymentStatus.PAID;
      payment.callback = payload;
      await queryRunner.manager.save(order.payment);

      //update order status
      order.status = OrderStatus.NEW;
      await queryRunner.manager.save(order);

      //log order status
      await queryRunner.manager.insert(OrderLog, {
        status: order.status,
        description: 'Payment successfully made',
        order,
      });

      await queryRunner.manager.insert(DashboardNotification, {
        is_read: false,
        status: 'new',
        type: 'order',
        order: order,
      });

      await queryRunner.commitTransaction();

      this.notificationGateway.server.emit('OrderNotification', {
        notification: 'New Order',
        content: order,
      });
      this.eventEmitter.emit(
        MSGEVEN.CHECKOUT_PAID,
        new CheckoutPaidEvent(order.user, order.order_items, {
          invoice: order.invoice,
          payment_fee: order.payment_fee,
          shipping_fee: order.shipping_fee,
          amount: order.amount,
          total_amount: order.total_amount,
        }),
      );
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw new InternalServerErrorException('transaction error');
    } finally {
      await queryRunner.release();
    }
  }

  private async refund(invoice: string, payload: any) {
    const payment = await this.orderPaymentRepository.findOne({
      where: { order: { invoice } },
    });

    if (!payment) throw new BadRequestException('invalid payment');

    //only payment with status pending will be update
    if (payment.status != PaymentStatus.PENDING) {
      throw new BadRequestException('Invalid order status');
    }

    //update payment status
    payment.status = PaymentStatus.REFUND;
    payment.callback = payload;
    await this.orderPaymentRepository.save(payment);
  }
}
