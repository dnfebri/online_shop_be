import { Order } from 'src/entities/order.entity';

export class CreateOrderItemDto {
  name: string;
  price: number;
  qty: number;
  amount: number;
  note: string;
  product_info: {
    reward: object;
  };
  order: Order;
}
