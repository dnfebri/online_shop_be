import { Provider } from '@nestjs/common';
import { UserVerifiedListener } from './user-verified.listener';
import { UserResetPasswordListener } from './user-reset-password.listener';
import { UserRegisteredListener } from './user-registered.listener';
import { MembershipActivatedListener } from './membership-activated.listener';
import { CheckoutPaidListener } from './checkout-paid.listener';
import { GuestOrderListener } from './guest-order.listener';

export const AuthListener: Provider[] = [
  UserRegisteredListener,
  UserVerifiedListener,
  UserResetPasswordListener,
  MembershipActivatedListener,
  CheckoutPaidListener,
  GuestOrderListener,
];
