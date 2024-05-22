import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EasywaService } from 'src/vendor/easywa/easywa.service';
import { NotificationTemplateService } from 'src/app-backoffice/notification-template/notification-template.service';
import { NOTIFICATION_TEMPLATE } from 'src/enums';
import { MSGEVEN } from 'src/shared/constants/events/message';
import { GuestOrderEvent } from '../events';

@Injectable()
export class GuestOrderListener {
  constructor(
    private readonly whatsappService: EasywaService,
    private readonly templateService: NotificationTemplateService,
  ) {}

  @OnEvent(MSGEVEN.GUEST_ORDER)
  async handleGuestOrder(event: GuestOrderEvent) {
    const template = await this.templateService
      .findBy({
        key: NOTIFICATION_TEMPLATE.GUEST_ORDER,
      })
      .then((result) => result?.template ?? '');

    const newTemplate = template.replace(
      '[user]',
      `${event.data.name}, Invoice : ${event.invoice}`,
    );
    await this.whatsappService.sendMessage({
      message: newTemplate,
      number: event.data.phone,
      type: 'sync',
    });
  }
}
