import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { AUTH_EVENT } from 'src/shared/constants/events/auth';
import { NotificationTemplateService } from 'src/app-backoffice/notification-template/notification-template.service';
import { EasywaService } from 'src/vendor/easywa/easywa.service';
import { UserVerifiedEvent } from '../events';
import { NOTIFICATION_TEMPLATE } from 'src/enums';

@Injectable()
export class UserVerifiedListener {
  constructor(
    private readonly whatsappService: EasywaService,
    private readonly templateService: NotificationTemplateService,
  ) {}

  @OnEvent(AUTH_EVENT.AUTH_VERIFIED)
  async handleUserVerifiedEvent(event: UserVerifiedEvent) {
    const template = await this.templateService
      .findBy({
        key: NOTIFICATION_TEMPLATE.MEMBERSHIP_ACTIVATED,
      })
      .then((result) => result?.template ?? '');
    await this.whatsappService.sendMessage({
      // TODO chnage literal string to template
      message: template,
      number: event.data.phone,
    });
  }
}
