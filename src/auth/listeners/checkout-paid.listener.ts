import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EasywaService } from 'src/vendor/easywa/easywa.service';
import { NotificationTemplateService } from 'src/app-backoffice/notification-template/notification-template.service';
import { NOTIFICATION_TEMPLATE } from 'src/enums';
import { MSGEVEN } from 'src/shared/constants/events/message';
import { CheckoutPaidEvent } from '../events/chekcout-paid.event';

@Injectable()
export class CheckoutPaidListener {
  constructor(
    private readonly whatsappService: EasywaService,
    private readonly templateService: NotificationTemplateService,
  ) {}

  @OnEvent(MSGEVEN.CHECKOUT_PAID)
  async handleCheckoutPaidEvent(event: CheckoutPaidEvent) {
    const template = await this.templateService
      .findBy({
        key: NOTIFICATION_TEMPLATE.CHECKOUT_PAID,
      })
      .then((result) => result?.template ?? '');

    const order_items = event.items.map((data, i) => {
      return `${i + 1}. ${data.name} (${data.qty}x)`;
    });

    const newTemplate = template
      .replace('[user]', event.user.name)
      .replace('[invoice]', event.meta.invoice)
      .replace('[orders]', order_items.join('\n'))
      .replace(
        '[payment_fee]',
        `payment fee: Rp. ${event.meta.payment_fee.toLocaleString('id-ID')}`,
      )
      .replace(
        '[shipping_fee]',
        `shipping fee: Rp. ${event.meta.shipping_fee.toLocaleString('id-ID')}`,
      )
      .replace(
        '[sub_total]',
        `sub total: Rp. ${event.meta.amount.toLocaleString('id-ID')}`,
      )
      .replace(
        '[total]',
        `total: Rp. ${event.meta.total_amount.toLocaleString('id-ID')}`,
      );

    await this.whatsappService.sendMessage({
      message: newTemplate,
      number: event.user.phone,
      type: 'sync',
    });
  }
}
