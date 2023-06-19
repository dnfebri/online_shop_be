import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { AUTH_EVENT } from 'src/shared/constants/events/auth';
import { UserResetPasswordEvent } from '../events';

@Injectable()
export class UserResetPasswordListener {
  @OnEvent(AUTH_EVENT.AUTH_REGISTERED)
  handleUserResetPasswordEvent(event: UserResetPasswordEvent) {
    // TODO send whatsapp notfiy from notification
    console.log(event);
  }
}
