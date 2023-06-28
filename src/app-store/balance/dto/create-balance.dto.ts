import { BalanceType } from "src/enums";

export class CreateBalanceDto{
    reference: string;
    type: BalanceType;
    amount: number;
    description?: string;
}