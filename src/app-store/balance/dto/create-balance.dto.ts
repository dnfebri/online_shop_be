import { BalanceName, BalanceType } from 'src/enums';

export class CreateBalanceDto {
  reference: string;
  type: BalanceType;
  name: BalanceName;
  amount: number;
  description?: string;
}
