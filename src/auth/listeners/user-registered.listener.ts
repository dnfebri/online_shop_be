import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { UserRegisteredEvent } from '../events/user-registered.event';
import { AUTH_EVENT } from 'src/shared/constants/events/auth';

@Injectable()
export class UserRegisteredListener {
  @OnEvent(AUTH_EVENT.AUTH_REGISTERED)
  handleUserRegisteredEvent(event: UserRegisteredEvent) {
    // TODO send whatsapp notfiy from notification
    console.log(event);
  }
}
