import { IPaginationOptions } from 'src/shared/types/pagination-options';

export interface SubCategoryFilter extends IPaginationOptions {
  category_id: number;
}
