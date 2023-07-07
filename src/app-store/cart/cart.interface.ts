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
  
  product_id?: number;
  variant_id?: number;
  weight?: number;
  height?: number;
  width?: number;
  length?: number;
  reward?: object;
}

export interface CartSummaryInterface {
  amount: number;
  weight: number;
  height: number;
  width: number;
  length: number;
}
