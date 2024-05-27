import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EasywaService } from 'src/vendor/easywa/easywa.service';
import { NotificationTemplateService } from 'src/app-backoffice/notification-template/notification-template.service';
import { NOTIFICATION_TEMPLATE } from 'src/enums';
import { MSGEVEN } from 'src/shared/constants/events/message';
import { GuestOrderEvent } from '../events';
import { ConfigService } from '@nestjs/config';
import { AllConfigType } from 'src/shared/config/config.type';

@Injectable()
export class GuestOrderListener {
  constructor(
    private readonly whatsappService: EasywaService,
    private readonly templateService: NotificationTemplateService,
    private configService: ConfigService<AllConfigType>,
  ) {}

  @OnEvent(MSGEVEN.GUEST_ORDER)
  async handleGuestOrder(event: GuestOrderEvent) {
    const template = await this.templateService
      .findBy({
        key: NOTIFICATION_TEMPLATE.GUEST_ORDER,
      })
      .then((result) => result?.template ?? '');

    const newTemplate = template
      .replace('[name]', `${event.user.name}`)
      .replace('[invoice]', `${event.invoice}`)
      .replace('[link]', `${event.feDomain}/order/${event.invoice}`)
      .replace(
        '[online_store]',
        `${this.configService.get('app.frontendDomain', {
          infer: true,
        })}`,
      )
      .split('[phone]')
      .join(event.user.phone);
    await this.whatsappService.sendMessage({
      message: newTemplate,
      number: event.user.phone,
      type: 'sync',
    });
  }
}
