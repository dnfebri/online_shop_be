export {
  XenditVirtualAccount,
  XenditVirtualAccountPayload,
} from './virtual-account.interface';

export interface XenditAuth {
  apiKey: string;
}

// interface XenditMeta {
//   [key: string]: string;
// }

interface XenditErrorPath {
  path: string;
  message: string;
}

export interface XenditError {
  error_code:
    | 'API_VALIDATION_ERROR'
    | 'INVALID_API_KEY'
    | 'REQUEST_FORBIDDEN_ERROR'
    | 'SERVER_ERROR'
    | string;
  message: string;
  errors: XenditErrorPath[];
}

export interface XenditBalance {
  balance: number;
}
