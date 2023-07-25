import { OrderStatus } from 'src/enums';
import { IPaginationOptions } from 'src/shared/types/pagination-options';

export interface OrderFilter extends IPaginationOptions {
  user?: string;
  invoice?: string;
  status?: OrderStatus;
}

export interface summaryItemInterface {
  price: number;
  weight: number;
  height: number;
  width: number;
  length: number;
}
