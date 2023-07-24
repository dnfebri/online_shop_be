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

export interface CourierData {
  logistic: {
    id: number;
    name: string;
    logo_url: string;
    code: string;
    company_name: string;
  };
  rate: {
    id: number;
    name: string;
    type: string;
    description: string;
    full_description: string;
    is_hubless: boolean;
  };
  min_day: number;
  max_day: number;
  total_price: number;
  insurance_fee: number;
  must_use_insurance: boolean;
  courier_hash: string;
}
