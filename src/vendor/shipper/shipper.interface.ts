export interface ShipperPricingInterface {
  cod: boolean;
  destination: {
    area_id: number;
    lat: string;
    lng: string;
    suburb_id: number;
  };
  for_order: boolean;
  height: number;
  item_value: number;
  length: number;
  limit: number;
  origin: {
    area_id: number;
    lat: string;
    lng: string;
    suburb_id: number;
  };
  page: number;
  sort_by: [];
  weight: number;
  width: number;
}
