import { Injectable, Logger } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { catchError, lastValueFrom, map } from 'rxjs';
import { AxiosError } from 'axios';
import { SettingService } from 'src/core/setting/setting.service';
import { ShipperPricingInterface } from './shipper.interface';
import { ShipperPricingEnum } from './shipper.enum';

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

  async getProvinces() {
    const setting: object = await this.settingService.findByKey(
      'SETTING:SHIPPER',
    );

    return await lastValueFrom(
      this.httpService
        .get(this.HOSTNAME + '/v3/location/provinces?country_id=228&limit=40', {
          headers: {
            'x-api-key': setting['x-api-key'],
          },
        })
        .pipe(
          map((response) => response.data.data),
          catchError((error: AxiosError) => {
            this.logger.error(error.message);
            return Promise.resolve();
          }),
        ),
    );
  }

  async getCitiesByProvince(province_id: number) {
    const setting: object = await this.settingService.findByKey(
      'SETTING:SHIPPER',
    );

    return await lastValueFrom(
      this.httpService
        .get(
          this.HOSTNAME +
            `/v3/location/province/${province_id}/cities?limit=100`,
          {
            headers: {
              'x-api-key': setting['x-api-key'],
            },
          },
        )
        .pipe(
          map((response) => response.data.data),
          catchError((error: AxiosError) => {
            this.logger.error(error.message);
            return Promise.resolve();
          }),
        ),
    );
  }

  async getSuburbsByCity(city_id: number) {
    const setting: object = await this.settingService.findByKey(
      'SETTING:SHIPPER',
    );

    return await lastValueFrom(
      this.httpService
        .get(this.HOSTNAME + `/v3/location/city/${city_id}/suburbs?limit=100`, {
          headers: {
            'x-api-key': setting['x-api-key'],
          },
        })
        .pipe(
          map((response) => response.data.data),
          catchError((error: AxiosError) => {
            this.logger.error(error.message);
            return Promise.resolve();
          }),
        ),
    );
  }

  async getAreaBySuburbs(suburb_id: number) {
    const setting: object = await this.settingService.findByKey(
      'SETTING:SHIPPER',
    );

    return await lastValueFrom(
      this.httpService
        .get(
          this.HOSTNAME + `/v3/location/suburb/${suburb_id}/areas?limit=100`,
          {
            headers: {
              'x-api-key': setting['x-api-key'],
            },
          },
        )
        .pipe(
          map((response) => response.data.data),
          catchError((error: AxiosError) => {
            this.logger.error(error.message);
            return Promise.resolve();
          }),
        ),
    );
  }

  async getAreaById(area_id: number) {
    const setting: object = await this.settingService.findByKey(
      'SETTING:SHIPPER',
    );
    return await lastValueFrom(
      this.httpService
        .get(this.HOSTNAME + `/v3/location/area/${area_id}`, {
          headers: {
            'x-api-key': setting['x-api-key'],
          },
        })
        .pipe(
          map((response) => response.data.data),
          catchError((error: AxiosError) => {
            this.logger.error(error.message);
            return Promise.resolve();
          }),
        ),
    );
  }

  async getPricing(payload: ShipperPricingInterface, type: ShipperPricingEnum) {
    const setting: object = await this.settingService.findByKey(
      'SETTING:SHIPPER',
    );
    return await lastValueFrom(
      this.httpService
        .get(this.HOSTNAME + `v3/pricing/domestic/${type}`, {
          headers: {
            'x-api-key': setting['x-api-key'],
          },
        })
        .pipe(
          map((response) => response.data.data),
          catchError((error: AxiosError) => {
            this.logger.error(error.message);
            return Promise.resolve();
          }),
        ),
    );
  }
}
