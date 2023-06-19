import { Provider } from '@nestjs/common';
import { UserActivatedListener } from './user-activated.listener';
import { UserRegisteredListener } from './user-registered.listener';
import { UserResetPasswordListener } from './user-reset-password.listener';

export const AuthListener: Provider[] = [
  UserRegisteredListener,
  UserActivatedListener,
  UserResetPasswordListener,
];
