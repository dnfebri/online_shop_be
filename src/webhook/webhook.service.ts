import { Injectable } from '@nestjs/common';
import { OrderService } from 'src/app-store/order/order.service';
import { OrderStatus } from 'src/enums';
import {
  XenditQRCodePayment,
  XenditQRCodeRefund,
  XenditVirtualAccountPayment,
} from 'src/vendor/xendit/intefaces';
import { XenditEWalletEvent } from 'src/vendor/xendit/intefaces/ewallet.interface';
import { XenditQRCodeEvent } from 'src/vendor/xendit/intefaces/qrcode.interface';
import { XenditService } from 'src/vendor/xendit/xendit.service';

@Injectable()
export class WebhookService {
  constructor(private readonly orderService: OrderService) {}

  async handleXenditQRCode(
    payload: XenditQRCodeEvent<XenditQRCodePayment | XenditQRCodeRefund>,
  ): Promise<void> {
    switch (payload.event) {
      case 'qr.payment':
        if (XenditService.isXenditQRCodePayment(payload.data)) {
          if (payload.data.status === 'SUCCEEDED')
            await this.orderService.updateStatus(
              payload.data.reference_id,
              OrderStatus.NEW,
              payload,
            );
          break;
        }
      case 'qr.refund':
        if (XenditService.isXenditQRCodeRefund(payload.data)) {
          await this.orderService.updateStatus(
            // TODO qrpy is from id qrstring what to set in reference
            payload.data.qrpy_id,
            OrderStatus.CANCELED,
            payload,
          );
          break;
        }
      default:
        return;
    }
  }

  async handleXenditVA(payload: XenditVirtualAccountPayment): Promise<void> {
    if (payload?.callback_virtual_account_id) {
      await this.orderService.updateStatus(
        payload.external_id,
        OrderStatus.NEW,
        payload,
      );
    }
    return;
  }

  async handleXenditEWallet(payload: XenditEWalletEvent): Promise<void> {
    switch (payload.event) {
      case 'ewallet.capture':
        await this.orderService.updateStatus(
          String(payload.data?.reference_id),
          OrderStatus.NEW,
          payload,
        );
        break;
      case 'ewallet.refund':
      case 'ewallet.void':
        await this.orderService.updateStatus(
          String(payload.data?.reference_id),
          OrderStatus.CANCELED,
          payload,
        );
        break;
      default:
        return;
    }
  }
}
