type XenditEwalletCode =
  | 'ID_OVO'
  | 'ID_DANA'
  | 'ID_LINKAJA'
  | 'ID_SHOPEEPAY'
  | 'ID_ASTRAPAY'
  | 'ID_JENIUSPAY'
  | 'ID_SAKUKU'
  | 'PH_PAYMAYA'
  | 'PH_GCASH'
  | 'PH_GRABPAY'
  | 'PH_SHOPEEPAY';

type XenditEWalletMethod = 'ONE_TIME_PAYMENT' | 'TOKENIZED_PAYMENT';

type XenditEWalletVoidStatus = 'PENDING' | 'FAILED' | 'SUCCEEDED';

type XenditEWalletBasket = {
  /**
   * Merchant's identifier for a specific product (<= 255 characters).
   */
  reference_id: string;

  /**
   * Name of the product.
   */
  name: string;

  /**
   * Merchant category for the item, e.g., "Electronics".
   */
  category: string;

  /**
   * Currency used for the transaction in ISO4217 format - IDR, PHP.
   */
  currency: string;

  /**
   * Price per unit in basket currency.
   */
  price: number;

  /**
   * Number of units of this item in the basket.
   */
  quantity: number;

  /**
   * Type of product - "PRODUCT" or "SERVICE".
   */
  type: string;

  /**
   * URL to the e-commerce page of the item.
   */
  url?: string;

  /**
   * Description of the product.
   */
  description?: string;

  /**
   * Merchant sub-category for the item, e.g., "Mobile Phone".
   */
  sub_category?: string;

  /**
   * User-defined object with JSON properties and values passed in during charge creation.
   * The object can have up to 50 keys, with key names up to 40 characters long and values up to 500 characters long.
   * This will only be used by the user and not Xendit.
   */
  metadata?: Record<string, any>;
};

export interface XenditEWalletPayload {
  /**
   * Reference ID provided by the merchant (255 characters).
   */
  reference_id: string;

  /**
   * Currency used for the transaction in ISO4217 format - IDR, PHP.
   */
  currency: 'IDR' | 'PHP';

  /**
   * Transaction amount to be paid.
   * Min - 1,000 for ID_JENIUSPAY and 100 IDR for all other eWallets or 1 PHP.
   * Max - based on eWallet holding limit.
   */
  amount: number;

  /**
   * Checkout method determines the payment flow used to process the transaction.
   * ONE_TIME_PAYMENT is used for single guest checkouts.
   * TOKENIZED_PAYMENT can be used for recurring payments.
   */
  checkout_method: XenditEWalletMethod;

  /**
   * Channel Code specifies which eWallet will be used to process the transaction.
   * Required if checkout_method = ONE_TIME_PAYMENT.
   * Optional if checkout_method = TOKENIZED_PAYMENT.
   */
  channel_code: XenditEwalletCode;

  /**
   * Channel specific information required for the transaction to be initiated.
   */
  channel_properties: {
    /**
     * OVO - one time payment required fields.
     */
    mobile_number?: string;

    /**
     * JENIUS PAY required fields.
     */
    cashtag?: string;

    /** Channel specific information required for the transaction to be initiated
     * OVO - tokenized payment required fields.
     * success_redirect_url?: string;
     * failure_redirect_url?: string;
     * redeem_points?: string;
     *
     * DANA, LINKAJA - one time payment, SHOPEEPAY (ID & PH) - one time payment, SAKUKU required fields.
     * success_redirect_url?: string;
     *
     * SHOPEEPAY (ID & PH) - tokenized payment required fields.
     * success_redirect_url?: string;
     * redeem_points?: string;
     *
     * GCASH, GRABPAY, ASTRAPAY, LINKAJA - tokenized payment required fields.
     * success_redirect_url?: string;
     * failure_redirect_url?: string;
     *
     * MAYA (PAYMAYA) required fields.
     * success_redirect_url?: string;
     * failure_redirect_url?: string;
     * cancel_redirect_url?: string;
     */

    success_redirect_url?: string;
    failure_redirect_url?: string;
    redeem_points?: 'REDEEM_NONE' | 'REDEEM_ALL';
    cancel_redirect_url?: string;
  };

  /**
   * ID of the payment method.
   * Required if checkout_method = TOKENIZED_PAYMENT.
   * Optional if checkout_method = ONE_TIME_PAYMENT.
   * Payment method is being used for tokenized payment to abstract your customer's e-wallet as a payment method.
   */
  payment_method_id?: string;

  /**
   * ID of the customer object to which the payment method will be linked to.
   * Use Create Customer API to create your customer.
   */
  customer_id?: string;

  /**
   * Array of objects describing the item(s) purchased.
   */
  basket?: XenditEWalletBasket[];

  /**
   * Object of additional information the user may use. Users define the JSON properties and values.
   * You can specify up to 50 keys, with key names up to 40 characters long and values up to 500 characters long.
   * This will only be used by the user and not Xendit.
   */
  metadata?: Record<string, any>;
}

export interface XenditEWallet {
  /**
   * Unique identifier for the charge request transaction. It will always have the prefix of 'ewc_', followed by a UUIDv4.
   */
  id: string;

  /**
   * Business ID of the merchant.
   */
  business_id: string;

  /**
   * Reference ID provided by the merchant.
   */
  reference_id: string;

  /**
   * Status of the charge request.
   */
  status: 'SUCCEEDED' | 'PENDING' | 'FAILED' | 'VOIDED' | 'REFUNDED';

  /**
   * Currency used for the transaction in ISO4217 format - IDR, PHP.
   */
  currency: string;

  /**
   * Requested charge amount from the merchant.
   */
  charge_amount: number;

  /**
   * Requested capture amount from the merchant. At the moment, capture_amount will always be the same as charge_amount.
   */
  capture_amount?: number;

  /**
   * Total amount refunded by the merchant to the end user.
   */
  refunded_amount?: number;

  /**
   * Checkout method determines the payment flow used to process the transaction.
   * ONE_TIME_PAYMENT is used for single guest checkouts.
   */
  checkout_method: XenditEWalletMethod;

  /**
   * Channel Code specifies which eWallet will be used to process the transaction.
   */
  channel_code: XenditEwalletCode;

  /**
   * Channel specific information required for the transaction to be initiated.
   */
  channel_properties?: {
    // OVO - one time payment required fields
    mobile_number?: string;

    // JENIUS PAY required fields
    cashtag?: string;

    /**
     * Redirection actions to be taken when is_redirect_required returned in response is true.
     * Merchants should choose one of the available options based on the ideal experience for their payment flows.
     *
     * OVO - tokenized payment required fields
     * success_redirect_url?: string;
     * failure_redirect_url?: string;
     * redeem_points?: 'REDEEM_NONE' | 'REDEEM_ALL';
     *
     * DANA, LINKAJA - one time payment, SHOPEEPAY (ID & PH) - one time payment, SAKUKU required fields
     * SHOPEEPAY (ID & PH) - tokenized payment required fields
     * GCASH, GRABPAY, ASTRAPAY, LINKAJA - tokenized payment required fields
     * success_redirect_url?: string;
     * failure_redirect_url?: string;
     *
     * MAYA (PAYMAYA) required fields
     *cancel_redirect_url?: string;
     */
    success_redirect_url?: string;
    failure_redirect_url?: string;
    cancel_redirect_url?: string;
    redeem_points?: 'REDEEM_NONE' | 'REDEEM_ALL';
  };

  /**
   * Redirection actions to be taken when is_redirect_required returned in response is true.
   * Merchants should choose one of the available options based on the ideal experience for their payment flows.
   */
  actions?: {
    desktop_web_checkout_url?: string;
    mobile_web_checkout_url?: string;
    mobile_deeplink_checkout_url?: string;
    qr_checkout_string?: string;
  };

  /**
   * Flag which indicates whether redirection is required for the end user to complete the payment.
   * When true, merchants should redirect the end user to the URL given in the "actions" field.
   * When false, there is no need for redirection for the payment process to continue.
   */
  is_redirect_required: boolean;

  /**
   * Callback URL to which payment notifications will be sent.
   */
  callback_url: string;

  /**
   * ISO 8601 Timestamp for charge object creation. Timezone UTC+0.
   */
  created: string;

  /**
   * ISO 8601 Timestamp for the latest charge object update. Timezone UTC+0.
   */
  updated: string;

  /**
   * Status of the void request. Available values: PENDING, FAILED, SUCCEEDED.
   */
  void_status?: XenditEWalletVoidStatus;

  /**
   * ISO 8601 Timestamp when the transaction was voided. Timezone UTC+0.
   */
  voided_at?: string;

  /**
   * Default: true. Field not in use currently.
   */
  capture_now: string;

  /**
   * ID of the customer object created with Xendit. ID to will be linked to the transaction.
   */
  customer_id?: string;

  /**
   * Xendit’s identifier for end user payment tokens binded with the merchant.
   * Only used for channels that support tokenized payments.
   */
  payment_method_id?: string;

  /**
   * Reason for failure of payment by end user or eWallet issuer.
   * The failure_code is notified to the merchant in the payment callback or GET payment status after the transaction is attempted by the end user.
   */
  failure_code?: string;

  /**
   * Array of objects describing the item(s) purchased.
   */
  basket?: XenditEWalletBasket[];

  /**
   * User-defined object with JSON properties and values passed in during charge creation.
   * The object can have up to 50 keys, with key names up to 40 characters long and values up to 500 characters long.
   * This will only be used by the user and not Xendit.
   */
  metadata?: Record<string, any>;
}

export interface XenditEWalletEvent {
  /**
   * Identifies the event that triggered a notification to the merchant.
   * Possible value: "ewallet.capture" | "ewallet.void" | "ewallet.refund" when eWallet provider confirms the payment status of a transaction.
   */
  event: 'ewallet.capture' | 'ewallet.void' | 'ewallet.refund';

  /**
   * Business ID of the merchant.
   */
  business_id: string;

  /**
   * ISO 8601 Timestamp for callback notification creation. Timezone UTC+0.
   */
  created: string;

  /**
   * eWallets charge object will be nested in this parameter. See below for full definitions.
   */
  data?: {
    /**
     * Unique identifier for charge request transaction.
     * It will always have the prefix of 'ewc_', followed by a UUIDv4.
     */
    id: string;

    /**
     * Business ID of the merchant.
     */
    business_id: string;

    /**
     * Reference ID provided by the merchant.
     * Note: It has to be unique per payment request.
     */
    reference_id: string;

    /**
     * Status of charge request.
     * Possible values: "SUCCEEDED", "FAILED", "VOIDED", "REFUNDED".
     */
    status: 'SUCCEEDED' | 'FAILED' | 'VOIDED' | 'REFUNDED';

    /**
     * Currency used for the transaction in ISO4217 format - IDR, PHP.
     */
    currency: 'IDR' | 'PHP';

    /**
     * Requested charge amount from the merchant.
     */
    charge_amount: number;

    /**
     * Requested capture amount from the merchant.
     * At the moment, capture_amount will always be the same as charge_amount.
     */
    capture_amount?: number;

    /**
     * Total amount refunded by the merchant to the end user.
     */
    refunded_amount?: number;

    /**
     * Checkout method determines the payment flow used to process the transaction.
     * Possible value: "ONE_TIME_PAYMENT" for single guest checkouts.
     */
    checkout_method: XenditEWalletMethod;

    /**
     * Channel Code specifies which eWallet will be used to process the transaction.
     * Possible values:
     * - ID_OVO
     * - ID_DANA
     * - ID_LINKAJA
     * - ID_SHOPEEPAY
     * - ID_ASTRAPAY
     * - ID_JENIUSPAY
     * - ID_SAKUKU
     * - PH_PAYMAYA
     * - PH_GCASH
     * - PH_GRABPAY
     * - PH_SHOPEEPAY
     */
    channel_code: XenditEwalletCode;

    /**
     * Channel specific information required for the transaction to be initiated.
     * This field may vary based on the channel_code.
     * Please refer to the Xendit documentation for specific fields based on the channel_code.
     */
    channel_properties?: Record<string, any>;

    /**
     * Redirection actions to be taken when is_redirect_required returned in response is true.
     * Merchants should choose one of the available options based on the ideal experience for their payment flows.
     */
    actions?: Record<string, any>;

    /**
     * Flag which indicates whether redirection is required for the end user to complete the payment.
     * When true, merchants should redirect the end user to the URL given in the "actions" field.
     * When false, there is no need for redirection for the payment process to continue.
     */
    is_redirect_required: boolean;

    /**
     * Callback URL to which payment notifications will be sent.
     */
    callback_url: string;

    /**
     * ISO 8601 Timestamp for charge object creation. Timezone UTC+0.
     */
    created: string;

    /**
     * ISO 8601 Timestamp for the latest charge object update. Timezone UTC+0.
     */
    updated: string;

    /**
     * Status of the void request.
     * Possible values: "PENDING", "FAILED", "SUCCEEDED".
     */
    void_status?: XenditEWalletVoidStatus;

    /**
     * ISO 8601 Timestamp when the transaction was voided. Timezone UTC+0.
     */
    voided_at?: string;

    /**
     * Default: true. Field not in use currently.
     */
    capture_now: string;

    /**
     * ID of the customer object created with Xendit.
     * ID to will be linked to the transaction.
     */
    customer_id?: string;

    /**
     * Xendit’s identifier for end user payment tokens binded with the merchant.
     * Only used for channels that support tokenized payments.
     */
    payment_method_id?: string;

    /**
     * Reason for failure of payment by end user or eWallet issuer.
     * The failure_code is notified to the merchant in the payment callback or GET payment status after the transaction is attempted by the end user.
     */
    failure_code?: string;

    /**
     * Array of objects describing the item(s) purchased.
     */
    basket?: XenditEWalletBasket[];

    /**
     * User-defined object with JSON properties and values passed in during charge creation.
     * The object can have up to 50 keys, with key names up to 40 characters long and values up to 500 characters long.
     * This will only be used by the user and not Xendit.
     */
    metadata?: Record<string, any>;
  };
}
