import { Order } from 'src/entities/order.entity';
import { Product } from 'src/entities/product.entity';

export class CreateOrderItemDto {
  name: string;
  price: number;
  qty: number;
  amount: number;
  note: string;
  weight: number;
  height: number;
  width: number;
  length: number;
  reward: object;
  order: Order;
  product: Partial<Product>;
}
