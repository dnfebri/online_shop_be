export interface CartInterface {
  id: number;
  product_id: number;
  variant_id: number;
  is_checked: boolean;
  slug: string;
  name: string;
  stock: number;
  weight: number;
  height: number;
  width: number;
  length: number;
  price: number;
  subtotal: number;
  qty: number;
  note: string;
  reward: object;
}

export interface CartSummaryInterface {
  amount: number;
  weight: number;
  height: number;
  width: number;
  length: number;
}
