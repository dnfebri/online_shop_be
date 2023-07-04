import { Address } from 'src/entities/address.entity';
import { Payment } from 'src/entities/payment.entity';
import { CartInterface } from '../cart/cart.interface';

export interface Checkout {
  summary: { amount: number };
  address: Address[];
  payments: Payment[];
  expeditions: object;
  carts: CartInterface[];
}
