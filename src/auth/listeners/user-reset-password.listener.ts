import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { AUTH_EVENT } from 'src/shared/constants/events/auth';
import { UserResetPasswordEvent } from '../events';
import { EasywaService } from 'src/vendor/easywa/easywa.service';
import { NotificationTemplateService } from 'src/app-backoffice/notification-template/notification-template.service';
import { NOTIFICATION_TEMPLATE } from 'src/enums';

@Injectable()
export class UserResetPasswordListener {
  constructor(
    private readonly whatsappService: EasywaService,
    private readonly templateService: NotificationTemplateService,
  ) {}

  @OnEvent(AUTH_EVENT.AUTH_RESET_PASSWORD)
  async handleUserResetPasswordEvent(event: UserResetPasswordEvent) {
    const template = await this.templateService
      .findBy({
        key: NOTIFICATION_TEMPLATE.USER_RESET_PASSWORD,
      })
      .then((result) => result?.template ?? '');

    await this.whatsappService.sendMessage({
      message: template.replace('[passcode]', event.passcode),
      number: event.data.phone,
      type: 'sync',
    });
  }
}
