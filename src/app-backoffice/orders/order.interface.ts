import { OrderStatus } from 'src/enums';
import { IPaginationOptions } from 'src/shared/types/pagination-options';

export interface OrderFilter extends IPaginationOptions {
  user?: string;
  invoice?: string;
  status?: OrderStatus;
  created_at?: Date[];
}

export interface TPurcaseOrderFilter extends IPaginationOptions {
  invoice?: string;
  status?: OrderStatus;
  created_at?: Date[];
}
