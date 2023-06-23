import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { AUTH_EVENT } from 'src/shared/constants/events/auth';
import { UserActivatedEvent } from '../events';
import { NotificationTemplateService } from 'src/app-backoffice/notification-template/notification-template.service';
import { EasywaService } from 'src/vendor/easywa/easywa.service';

@Injectable()
export class UserActivatedListener {
  constructor(
    private readonly whatsappService: EasywaService,
    private readonly templateService: NotificationTemplateService,
  ) {}

  @OnEvent(AUTH_EVENT.AUTH_ACTIVATED)
  async handleUserActivatedEvent(event: UserActivatedEvent) {
    await this.whatsappService.sendMessage({
      // TODO chnage literal string to template
      message: 'Selamat bergabung',
      number: event.data.phone,
    });
  }
}
