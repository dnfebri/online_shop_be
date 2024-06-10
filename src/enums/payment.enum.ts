export enum PaymentStatus {
  PENDING = 'pending',
  PAID = 'paid',
  EXPIRED = 'expired',
  REFUND = 'refund',
}

export enum PaymentProvider {
  XENDIT = 'xendit',
  BALANCE = 'balance',
  TOKOPEDIA = 'tokopedia',
  SHOPEE = 'shopee',
  LAZADA = 'lazada',
}

export enum PaymentGroup {
  WALLET = 'wallet',
  VIRTUAL_ACCOUNT = 'va',
  BANK_TRANSFER = 'banktransfer',
  CONVENIENCE_STORE = 'cstore',
  E_WALLET = 'ewallet',
  COD = 'cod',
  PAY_LATER = 'paylater',
  QRIS = 'qris',
}
