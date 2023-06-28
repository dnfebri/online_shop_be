import { User } from "src/entities/user.entity";
import { OrderStatus } from "src/enums";
import { ulid } from "ulid";

export class CreateOrderDto {
    invoice?: string = ulid();

    payment_fee: number;

    shipping_fee: number;

    amount: number;

    total_amount: number;

    status: OrderStatus;

    user: User;
}