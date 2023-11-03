import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EasywaService } from 'src/vendor/easywa/easywa.service';
import { NotificationTemplateService } from 'src/app-backoffice/notification-template/notification-template.service';
import { NOTIFICATION_TEMPLATE } from 'src/enums';
import { MSGEVEN } from 'src/shared/constants/events/message';
import { MembershipActivatedEvent } from '../events';

@Injectable()
export class MembershipActivatedListener {
  constructor(
    private readonly whatsappService: EasywaService,
    private readonly templateService: NotificationTemplateService,
  ) {}

  @OnEvent(MSGEVEN.MEMBERSHIP_ACTIVATED)
  async handleMemberaActivatedEvent(event: MembershipActivatedEvent) {
    const template = await this.templateService
      .findBy({
        key: NOTIFICATION_TEMPLATE.MEMBERSHIP_ACTIVATED,
      })
      .then((result) => result?.template ?? '');

    console.log(event.data);

    await this.whatsappService.sendMessage({
      message: template,
      number: event.data.phone,
      type: 'sync',
    });
  }
}
