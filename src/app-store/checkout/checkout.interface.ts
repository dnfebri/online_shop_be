import { Address } from 'src/entities/address.entity';
import { Expedition } from 'src/entities/expedition.entity';
import { Payment } from 'src/entities/payment.entity';
import { CartInterface } from '../cart/cart.interface';

export interface Checkout {
  address: Address[];
  payments: Payment[];
  expeditions: Expedition[];
  carts: CartInterface[];
}
