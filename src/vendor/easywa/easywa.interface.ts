export interface EasywaAuth {
  email: string;
  'secret-key': string;
}

export interface EasywaResponse {
  status: boolean;
  msg: string;
}

export type EasywaResponseStatus = EasywaResponse & {
  updated_at?: string;
  qr?: string;
  number: string;
};

export type EasywaResponseCheckNumber = EasywaResponseContact;

export interface EasywaResponseContact {
  [key: string]: {
    id: string;
    name: string;
  };
}

export type EasywaResponseGroup = EasywaResponseContact;

export interface EasywaSendMessagePayload {
  number: string; // Phone Number
  message: string;
  file?: string; // URL File
  type?: 'sync' | 'async';
  delay?: number; // Affected Async only
}

export interface EasywaSendMessageGroupPayload {
  group_name: string; // Group name
  message: string;
}

export type EasywaResponseSendMessage = EasywaResponse & {
  job_id?: string;
};

export type EasywaResponseSendGroup = EasywaResponse;
