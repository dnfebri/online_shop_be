import { OrderItem } from 'src/entities/order-item.entity';
import { User } from 'src/entities/user.entity';

type TMeta = {
  invoice: string;
  payment_fee: number;
  shipping_fee: number;
  amount: number;
  total_amount: number;
};

export class CheckoutPaidEvent {
  user: User;
  items: OrderItem[];
  meta: TMeta;

  constructor(user: User, items: OrderItem[], meta: TMeta) {
    this.user = user;
    this.items = items;
    this.meta = meta;
  }
}
