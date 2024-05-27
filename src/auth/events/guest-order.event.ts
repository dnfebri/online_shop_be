import { User } from 'src/entities/user.entity';

export class GuestOrderEvent {
  user: User;
  invoice: string;
  feDomain: string;
  constructor(data: User, invoice: string, feDomain: string) {
    this.user = data;
    this.invoice = invoice;
    this.feDomain = feDomain;
  }
}
