import { Order } from 'src/entities/order.entity';

export class CreateOrderShippingDto {
  cod: boolean;

  use_insurance: boolean;

  payload: object;

  order: Order;
}
