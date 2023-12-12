import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { catchError, lastValueFrom, map } from 'rxjs';
import { SettingService } from 'src/core/setting/setting.service';
import { ShipperRateType } from './shipper.enum';
import {
  ShipperOrderPayload,
  ShipperPricingPayload,
  ShipperSetting,
} from './shipper.interface';
import { SETTING_SHIPPER } from 'src/shared/constants';

@Injectable()
export class ShipperService {
  private HOSTNAME: string;
  private readonly logger = new Logger(ShipperService.name);

  constructor(
    private readonly httpService: HttpService,
    private readonly settingService: SettingService,
  ) {
    const env = process.env.NODE_ENV;

    if (env == 'production') {
      this.HOSTNAME = 'https://merchant-api.shipper.id';
    } else {
      this.HOSTNAME = 'https://merchant-api-sandbox.shipper.id';
    }
  }

  private async makeRequest(
    method: 'GET' | 'POST',
    endpoint: string,
    body?: any,
  ) {
    const setting = await this.settingService.findByKey<ShipperSetting>(
      SETTING_SHIPPER,
    );
    try {
      return await lastValueFrom(
        this.httpService
          .request({
            method,
            url: this.HOSTNAME + endpoint,
            headers: {
              'x-api-key': setting['x-api-key'],
            },
            data: body,
          })
          .pipe(
            map((response) => response.data.data),
            catchError((error) => {
              this.logger.error(error.response?.data ?? error.message);
              throw new InternalServerErrorException(
                error.response?.data ?? error.message,
              );
            }),
          ),
      );
    } catch (error) {
      return error;
    }
  }

  async getProvinces() {
    return await this.makeRequest(
      'GET',
      '/v3/location/provinces?country_id=228&limit=40',
    );
  }

  async getCitiesByProvince(province_id: number) {
    return await this.makeRequest(
      'GET',
      `/v3/location/province/${province_id}/cities?limit=100`,
    );
  }

  async getSuburbsByCity(city_id: number) {
    return await this.makeRequest(
      'GET',
      `/v3/location/city/${city_id}/suburbs?limit=100`,
    );
  }

  async getAreaBySuburbs(suburb_id: number) {
    return await this.makeRequest(
      'GET',
      `/v3/location/suburb/${suburb_id}/areas?limit=100`,
    );
  }

  async getAreaById(area_id: number) {
    return await this.makeRequest('GET', `/v3/location/area/${area_id}`);
  }

  async getPricing(payload: ShipperPricingPayload, rate_type: ShipperRateType) {
    return await this.makeRequest(
      'POST',
      `/v3/pricing/domestic/${rate_type}`,
      payload,
    );
  }

  async createOrder(payload: ShipperOrderPayload) {
    return await this.makeRequest('POST', `/v3/order`, payload);
  }

  async getOrder(external_id: string) {
    return await this.makeRequest(
      'GET',
      `/v3/order/external-id/${external_id}`,
    );
  }
}
