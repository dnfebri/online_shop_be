import { Cart } from 'src/entities/cart.entity';
import { Expedition } from 'src/entities/expedition.entity';
import { Payment } from 'src/entities/payment.entity';

export interface Checkout {
  payments: Payment[];
  expeditions: Expedition[];
  carts: Cart[];
}
