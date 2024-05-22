import { User } from 'src/entities/user.entity';

export class GuestOrderEvent {
  data: User;
  invoice: string;
  constructor(data: User, invoice: string) {
    this.data = data;
    this.invoice = invoice;
  }
}
