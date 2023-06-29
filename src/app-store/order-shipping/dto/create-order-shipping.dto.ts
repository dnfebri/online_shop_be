export class CreateOrderShippingDto {
  receiver: string;

  phone: string;

  courier: { cod: boolean; rate_id: number; use_insurance: boolean };

  origin: {
    address: string;
    area_id: number;
    area_name: string;
    city_id: number;
    city_name: string;
    country_id: number;
    country_name: string;
    direction: string;
    lat: string;
    lng: string;
    postcode: string;
    province_id: number;
    province_name: string;
    suburb_id: number;
    suburb_name: string;
  };

  destination: {
    address: string;
    area_id: number;
    area_name: string;
    city_id: number;
    city_name: string;
    country_id: number;
    country_name: string;
    direction: string;
    lat: string;
    lng: string;
    postcode: string;
    province_id: number;
    province_name: string;
    suburb_id: number;
    suburb_name: string;
  };
}
