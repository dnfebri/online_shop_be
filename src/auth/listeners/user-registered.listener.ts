import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { UserRegisteredEvent } from '../events/user-registered.event';
import { AUTH_EVENT } from 'src/shared/constants/events/auth';
import { EasywaService } from 'src/vendor/easywa/easywa.service';
import { NotificationTemplateService } from 'src/app-backoffice/notification-template/notification-template.service';
import { NOTIFICATION_TEMPLATE } from 'src/enums';

@Injectable()
export class UserRegisteredListener {
  constructor(
    private readonly whatsappService: EasywaService,
    private readonly templateService: NotificationTemplateService,
  ) {}

  @OnEvent(AUTH_EVENT.AUTH_REGISTERED)
  async handleUserRegisteredEvent(event: UserRegisteredEvent) {
    const template = await this.templateService
      .findBy({
        key: NOTIFICATION_TEMPLATE.USER_REGISTER,
      })
      .then((result) => result?.template ?? '');
    console.log('here', template);

    await this.whatsappService.sendMessage({
      message: template.replace('[passcode]', event.passcode),
      number: event.data.phone,
      type: 'sync',
    });
  }
}
