import { Order } from "src/entities/order.entity";
import { PaymentStatus } from "src/enums";

export class CreateOrderPaymentDto{
    name: string;
    provider: string;
    code: string;
    fee: number;
    order_amount: number;
    total_amount: number;
    status: PaymentStatus;
    order: Order
}