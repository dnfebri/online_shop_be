import { Injectable } from '@nestjs/common';
import { OrderService } from 'src/app-store/order/order.service';
import { OrderStatus } from 'src/enums';
import { XenditVirtualAccountPayment } from 'src/vendor/xendit/intefaces';
import { XenditEWalletEvent } from 'src/vendor/xendit/intefaces/ewallet.interface';
import { XenditQRCodePayment } from 'src/vendor/xendit/intefaces/qrcode.interface';

@Injectable()
export class WebhookService {
  constructor(private readonly orderService: OrderService) {}

  async handleXenditQRIS(payload: XenditQRCodePayment): Promise<void> {
    switch (payload.event) {
      case 'qr.payment':
        await this.orderService.updateStatus(
          payload.data.reference_id,
          OrderStatus.PENDING,
        );
      case 'qr.refund':
        await this.orderService.updateStatus(
          payload.data.reference_id,
          OrderStatus.CANCELED,
        );
        break;
      default:
        return;
    }
  }

  async handleXenditVA(payload: XenditVirtualAccountPayment): Promise<void> {
    if (payload.callback_virtual_account_id) {
      await this.orderService.updateStatus(
        payload.external_id,
        OrderStatus.PENDING,
      );
    }
    return;
  }

  async handleXenditEWallet(payload: XenditEWalletEvent): Promise<void> {
    switch (payload.event) {
      case 'ewallet.capture':
        await this.orderService.updateStatus(
          String(payload.data?.reference_id),
          OrderStatus.PENDING,
        );
        break;
      case 'ewallet.refund':
      case 'ewallet.void':
        await this.orderService.updateStatus(
          String(payload.data?.reference_id),
          OrderStatus.CANCELED,
        );
        break;
      default:
        return;
    }
  }
}
