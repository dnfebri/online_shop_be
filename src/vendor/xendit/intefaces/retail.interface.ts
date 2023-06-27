export interface XenditRetailayload {
  /**
   * An ID of your choice. Often it is a unique identifier like a phone number, email, or transaction ID.
   * Maximum length allowed is 1000 characters.
   */
  external_id: string;

  /**
   * Name of the fixed payment code you want to create.
   * Available Retail Outlets: ALFAMART and INDOMARET.
   */
  retail_outlet_name: 'ALFAMART' | 'INDOMARET';

  /**
   * Name of the user - this might be used by the Retail Outlets cashier to validate the end user.
   * Characters allowed: alphanumeric.
   * Special Characters: # / . " - , ' _ @ ( ) & ] [ :
   * Minimum length: 1 character.
   * Maximum length: 40 characters for ALFAMART, 45 characters for INDOMARET.
   */
  name: string;

  /**
   * The amount that is expected to be paid by the end customer.
   * Minimum amount: Rp 10,000.
   * Maximum amount: Rp 2,500,000 for ALFAMART, Rp 5,000,000 for INDOMARET.
   */
  expected_amount: number;

  /**
   * You can assign a specific fixed payment code using this parameter.
   * Example: "12345". If not provided, one will be picked at random.
   *
   * Make sure that when you want to create a payment code, you do not include the prefix in this field.
   * For example, if your prefix is "PSTEST" and you want to create a payment code "PSTEST12345",
   * you can only fill "12345" in this field.
   *
   * Note: Check your prefix information in Retail Outlet details.
   */
  payment_code?: string;

  /**
   * The time when the fixed payment code will expire.
   * Format: ISO 8601 Date.
   * Timezone: UTC.
   * Default: The expiration date will be 31 years from the payment code generated.
   */
  expiration_date?: string;

  /**
   * When set to true, the fixed payment code will be inactive after it is paid.
   * Default: false.
   */
  is_single_use?: boolean;
}

export interface XenditRetail {
  /**
   * Unique identifier for this transaction.
   */
  id: string;

  /**
   * An ID of your choice which you provided upon fixed payment code creation.
   */
  external_id: string;

  /**
   * 3-6 characters that differentiate your fixed payment code from the others.
   */
  prefix: string;

  /**
   * Complete fixed payment code (including prefix). This is what a user will need to tell the Retail Outlets cashier
   * or show via barcode page.
   */
  payment_code: string;

  /**
   * Name for the relevant Retail Outlet, e.g., ALFAMART or INDOMARET.
   */
  retail_outlet_name: 'ALFAMART' | 'INDOMARET';

  /**
   * Name for the fixed payment code.
   */
  name: string;

  /**
   * Nominal amount that is paid.
   */
  amount: number;

  /**
   * Status of payment. Possible value(s): SETTLING or COMPLETED.
   * SETTLING means that the transaction has already been paid but is still waiting for settlement time.
   * COMPLETED means that the transaction has already been paid and settled.
   */
  status: 'SETTLING' | 'COMPLETED';

  /**
   * Date time that the fixed payment code was paid. Format: ISO 8601 Date.
   */
  transaction_timestamp: string;

  /**
   * Our internal system's payment ID that can be used as a payment reference.
   */
  payment_id: string;

  /**
   * Unique ID for the fixed payment code payment.
   */
  fixed_payment_code_payment_id: string;

  /**
   * Unique ID for the fixed payment code.
   */
  fixed_payment_code_id: string;

  /**
   * Your user ID.
   */
  owner_id: string;
}
