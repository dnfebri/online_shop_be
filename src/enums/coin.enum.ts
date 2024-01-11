export enum CoinStatus {
  NEW = 'new',
  PENDING = 'pending',
  DISBURSE = 'disburse',
  CANCELED = 'canceled',
}

export enum CoinEventType {
  CHECKOUT = 'checkout',
  BUNDLING = 'bundling',
  ITEM = 'item',
}
