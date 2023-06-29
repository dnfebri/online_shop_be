export interface CartInterface {
  id: number;
  is_checked: boolean;
  slug: string;
  name: string;
  stock: number;
  price: number;
  subtotal: number;
  qty: number;
  note: string;
  reward: object;
}
