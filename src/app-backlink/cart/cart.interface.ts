interface IFlashSale {
  id?: number;
  start?: string;
  end?: string;
  price?: number;
  discount?: number;
  margin_stock?: number;
  discount_price?: number;
}
export interface CartInterface {
  id: number;
  img: string;
  is_checked: boolean;
  slug: string;
  name: string;
  stock: number;
  price: number;
  subtotal: number;
  qty: number;
  note: string;
  flash_sale?: IFlashSale;
  bundling?: string[] | null;
  minimum_item_calculation?: number | null;

  product_id?: number;
  variant_id?: number;
  weight?: number;
  height?: number;
  width?: number;
  length?: number;
  reward?: object;
  coin_level?: object;
}

export interface CartSummaryInterface {
  amount: number;
  weight: number;
  height: number;
  width: number;
  length: number;
}
