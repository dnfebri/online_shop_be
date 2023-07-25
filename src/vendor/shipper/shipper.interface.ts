export interface ShipperSetting {
  'x-api-key': string;
  expeditions: object;
  consigner: {
    name: string;
    phone_number: string;
  };
  origin: {
    area_id: number;
    lat: string;
    lng: string;
    suburb_id: number;
  };
}

export interface ShipperPricingPayload {
  cod: boolean;
  for_order: boolean;
  item_value: number;
  weight: number;
  height: number;
  width: number;
  length: number;
  destination: {
    area_id: number;
    lat: string;
    lng: string;
    suburb_id: number;
  };
  origin: {
    area_id: number;
    lat: string;
    lng: string;
    suburb_id: number;
  };
  limit: number;
  page: number;
  sort_by: object;
}

type Item = {
  name: string;
  price: number;
  qty: number;
};

export interface ShipperOrderPayload {
  consignee: {
    name: string;
    phone_number: string;
  };
  consigner: {
    name: string;
    phone_number: string;
  };
  courier: {
    cod: boolean;
    rate_id: number;
    use_insurance: boolean;
  };
  coverage: string;
  destination: {
    address: string;
    area_id: number;
    lat: string;
    lng: string;
  };
  external_id: string;
  origin: {
    address: string;
    area_id: number;
    lat: string;
    lng: string;
  };
  package: {
    height: number;
    items: Item[];
    length: number;
    package_type: number;
    price: number;
    weight: number;
    width: number;
  };
  payment_type: string;
}

export interface ShipperCallback {
  auth: string;
  order_id: string;
  tracking_id: string;
  order_tracking_id: string;
  external_id: string;
  status_date: string;
  internal: {
    id: number;
    name: string;
    description: string;
  };
  external: {
    id: number;
    name: string;
    description: string;
  };
  internal_status: {
    code: number;
    name: string;
    description: string;
  };
  external_status: {
    code: number;
    name: string;
    description: string;
  };
  awb_no: string;
}
