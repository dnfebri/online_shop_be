export interface XenditVirtualAccountPayload {
  /**
   * An ID of your choice. Often it is a unique identifier like a phone number, email, or transaction ID.
   * Characters: Special and alphanumeric
   * Minimum character: 1 character
   * Maximum characters: 950 characters
   */
  external_id: string;

  /**
   * Bank code of the virtual account you want to create.
   * Available bank codes for Indonesia: BCA, BNI, BRI, BJB, BSI, BNC, CIMB, DBS, MANDIRI, PERMATA, SAHABAT_SAMPOERNA
   * Available bank codes for Vietnam: PV, VIETCAPITAL, WOORI
   * Note: We recommend you create a BNI Virtual Account for interbank transfers for a higher success rate.
   */
  bank_code:
    | 'BCA'
    | 'BNI'
    | 'BRI'
    | 'BJB'
    | 'BSI'
    | 'BNC'
    | 'CIMB'
    | 'DBS'
    | 'MANDIRI'
    | 'PERMATA'
    | 'SAHABAT_SAMPOERNA';

  /**
   * Name of the user/virtual account. This will be displayed in the bank's user interface, e.g., ATM confirmation screens.
   * Characters: Only alphabet. For BCA Aggregator, alphabet and numbers are allowed.
   * Minimum length: 1 character, except for BCA where the minimum length is 3 characters.
   * Note:
   * - Name can only contain letters and spaces and has length restrictions depending on the banks. It cannot contain names from bank/institution/government.
   * - For the Individual account type, VA name is not customizable and will always follow your business name.
   * - A prefix will be included in the response for BNI VA (XDT-) and CIMB VA (Xendit). The prefix is mandatory from the bank.
   */
  name: string;

  /**
   * You can assign a specific Virtual Account number using this parameter. If you do not send one, one will be picked at random.
   * Make sure the number you specify is within your Virtual Account range. Check your Virtual Account range in Virtual Account Settings.
   * Example: If your BRI Virtual Account range: 26215 9999000001 - 26215 9999999999, request virtual_account_number: 9999100101 will be accepted as the value is within VA range, while virtual_account_number: 262159999100101 will throw VIRTUAL_ACCOUNT_NUMBER_OUTSIDE_RANGE
   * Note: Your VA range in TEST and LIVE mode might be different. When going live, double check and adjust your request to follow the respective VA range.
   */
  virtual_account_number?: string;

  /**
   * The country in which the virtual account operates.
   * Available countries: ID (Indonesia) and VN (Vietnam)
   */
  country?: 'ID' | 'VN';

  /**
   * The currency of payment in which the virtual account can accept.
   * Available currencies for Indonesia: IDR and USD
   * Available currencies for Vietnam: VND
   */
  currency?: string;

  /**
   * There are 2 types of Virtual Account:
   * - Single-use Virtual Account (is_single_use: true) can only be paid once. Used VA number can be recreated for other customer/invoice/transaction.
   * - Multiple-use Virtual Account (is_single_use: false) allows your customer to pay to the same Virtual Account continuously.
   */
  is_single_use?: boolean;

  /**
   * There are 2 types of Virtual Account amount: open or closed amount.
   * - Open amount: Your customer can pay any amount to the Virtual Account.
   * - Closed amount: Your customer can only pay the amount specified by you. Payment will be rejected if the attempted payment amount deviates from the amount you specified. Specify the amount using the expected_amount parameter below.
   */
  is_closed?: boolean;

  /**
   * Required amount to be paid by your customer for a closed Virtual Account.
   * For BNI, BJB, BRI, BSI, BNC, MANDIRI, and SAHABAT_SAMPOERNA:
   * - Minimum amount: IDR 1
   * - Maximum amount: IDR 50,000,000,000
   * For PERMATA:
   * - Minimum amount: IDR 1
   * - Maximum amount: IDR 9,999,999,999
   * For BCA:
   * - Minimum amount: IDR 10,000
   * - Maximum amount: IDR 999,999,999,999
   * For CIMB:
   * - Minimum amount: IDR 1,000
   * - Maximum amount: IDR 50,000,000,000
   * For DBS:
   * - Minimum amount: USD 1.00
   * - Maximum amount: USD 50,000,000,000.00
   */
  expected_amount?: number;

  /**
   * Minimum amount to be paid by your customer for an open Virtual Account. It should use an amount above the minimum amount from the bank.
   * Available banks: BCA, BNC, and CIMB
   */
  min_amount?: number;

  /**
   * Maximum amount to be paid by your customer for an open Virtual Account. It should use an amount below the maximum amount from the bank.
   * Available banks: BCA, BNC, and CIMB
   */
  max_amount?: number;

  /**
   * The suggested amount you want to assign.
   * Available banks: BRI and MANDIRI
   * Note: Suggested amounts are the amounts that can be seen as a suggestion, but the user can still enter any numbers.
   */
  suggested_amount?: number;

  /**
   * ISO8601 timestamp of Virtual Account expiration time.
   * Timezone: UTC+0
   */
  expiration_date?: string;

  /**
   * Description for the Virtual Account. Available for BRI and BSI.
   * Characters: Special and alphanumeric
   * Minimum length: 1 character
   */
  description?: string;
}

export interface XenditVirtualAccount {
  /**
   * Unique Xendit ID for the Virtual Account. Use this ID for support escalation and reconciliation.
   * Can be used to link VA to Invoice using create Invoices API.
   */
  id: string;

  /**
   * An ID of your choice which you provided upon request.
   */
  external_id: string;

  /**
   * Your Xendit Business ID.
   */
  owner_id: string;

  /**
   * Bank code of the virtual account you want to create.
   */
  bank_code: string;

  /**
   * Prefix for the Virtual Account. For the aggregator model, this is Xendit's merchant code.
   * For the switcher model, this is the merchant code that you received from the bank.
   * Learn more about Virtual Account models here.
   */
  merchant_code: string;

  /**
   * Complete Virtual Account number (including merchant code as prefix).
   * This is what a user will use to pay the Virtual Account.
   */
  account_number: string;

  /**
   * Name for the Virtual Account.
   */
  name: string;

  /**
   * The country in which the virtual account operates.
   */
  country: string;

  /**
   * The currency of payment in which the virtual account can accept.
   * Available for API version 2018-12-21.
   */
  currency: string;

  /**
   * There are 2 types of Virtual Account:
   * - Single-use Virtual Account will be inactive automatically upon successful payment.
   * - Multiple-use Virtual Account (is_single_use: false) remains active upon successful payment
   *   and can continue to receive payments using the same Virtual Account.
   */
  is_single_use: boolean;

  /**
   * There are 2 types of Virtual Account amount:
   * - Open amount means your customer can pay any amount to the Virtual Account.
   * - Closed amount means your customer can only pay the amount specified by you.
   *   Payment will be rejected if the attempted payment amount deviates from the amount you specified.
   *   Specify the amount using the expected_amount parameter below.
   */
  is_closed: boolean;

  /**
   * Required amount to be paid by your customer for a closed Virtual Account.
   */
  expected_amount?: number;

  /**
   * Minimum amount to be paid by your customer for an open Virtual Account.
   * It should use an amount above the minimum amount from the bank.
   */
  min_amount?: string;

  /**
   * Maximum amount to be paid by your customer for an open Virtual Account.
   * It should use an amount below the maximum amount from the bank.
   */
  max_amount?: string;

  /**
   * Suggested amount for the Virtual Account.
   */
  suggested_amount?: number;

  /**
   * ISO8601 timestamp of Virtual Account expiration time. Timezone UTC+0.
   */
  expiration_date?: string;

  /**
   * Description of the Virtual Account that will be displayed in the payment interface.
   */
  description?: string;

  /**
   * Status of the Virtual Account that defines if it’s PENDING, INACTIVE, or ACTIVE.
   * - Status is PENDING if Virtual Account creation request has been sent and request is being processed by the bank.
   * - Status is INACTIVE if the single-use Virtual Account has been paid or already expired.
   * - If the status is ACTIVE, the Virtual Account is ready to be used by the end user.
   */
  status: string;
}

export interface XenditVirtualAccountPayment {
  /**
   * ID of the Virtual Account Payment. Use this ID for support escalation and reconciliation.
   */
  id: string;

  /**
   * Our internal system’s payment ID.
   */
  payment_id: string;

  /**
   * ID of the Virtual Account that was paid.
   */
  callback_virtual_account_id?: string;

  /**
   * External ID of the Virtual Account.
   */
  external_id: string;

  /**
   * Bank code of the Virtual Account.
   */
  bank_code: string;

  /**
   * Virtual Account merchant code identified via the first 4-5 digits of Virtual Account number.
   */
  merchant_code: string;

  /**
   * Virtual Account number exclude the prefix (merchant code).
   */
  account_number: string;

  /**
   * The currency of payment in which the virtual account can accept, if it's not specified, it will be using IDR by default.
   */
  currency: string;

  /**
   * The country in which the virtual account operates, if it's not specified, it will be using ID by default.
   */
  country: string;

  /**
   * Amount that was paid to the Virtual Account.
   */
  amount: number;

  /**
   * Date time of the Virtual Account transaction.
   */
  transaction_timestamp: string;

  /**
   * Name of the end user that paid into the Virtual Account. Available for BNC, DBS, and SAHABAT_SAMPOERNA.
   */
  sender_name?: string;

  /**
   * Additional information from the bank.
   */
  payment_detail?: {
    /**
     * Banking channels or interface such as mobile banking, ATM, etc. that were used by the end user to pay the Virtual Account.
     * Available for BNC.
     * The possible values are: API, ATM, DEBIT_CARD, EDC, INTERNET_BANKING, MOBILE_BANKING, and TELLER.
     */
    payment_interface?: string;

    /**
     * Reference number from the bank that can be used for reconciliation.
     * Available for BCA and BNC.
     */
    reference?: string;

    /**
     * A remark that is inputted by the payer when they are about to make a payment.
     * Available for SAHABAT_SAMPOERNA.
     */
    remark?: string;

    /**
     * Account number of the end user that paid into the Virtual Account.
     * Available for BNC.
     */
    sender_account_number?: string;

    /**
     * Channel code (generally a bank code) that was used by the end user to pay the Virtual Account.
     * Available for BNC.
     */
    sender_channel_code?: string;
  };

  /**
   * The transfer processing method that was used by the end user to pay the Virtual Account.
   * Available for BNC.
   * The possible values are: BI_FAST, INHOUSE, RTGS, RTOL, and SKN.
   */
  transfer_method?: string;
}
