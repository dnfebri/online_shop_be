import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { AUTH_EVENT } from 'src/shared/constants/events/auth';
import { UserActivatedEvent } from '../events';

@Injectable()
export class UserActivatedListener {
  @OnEvent(AUTH_EVENT.AUTH_RESET_PASSWORD)
  handleUserActivatedEvent(event: UserActivatedEvent) {
    // TODO send whatsapp notfiy from notification
    console.log(event);
  }
}
