import { Injectable } from '@nestjs/common';
import { removeObjectsByDepth } from 'src/shared/utils/object-remover';
import { ShipperService } from 'src/vendor/shipper/shipper.service';

@Injectable()
export class RegionService {
  constructor(private readonly shipperService: ShipperService) {}

  async province() {
    return removeObjectsByDepth(await this.shipperService.getProvinces(), 2);
  }

  async getCitiesByProvince(province_id: number) {
    return removeObjectsByDepth(
      await this.shipperService.getCitiesByProvince(province_id),
      2,
    );
  }

  async getSuburbsByCity(city_id: number) {
    return removeObjectsByDepth(
      await this.shipperService.getSuburbsByCity(city_id),
      2,
    );
  }

  async getAreaBySuburbs(suburb_id: number) {
    return removeObjectsByDepth(
      await this.shipperService.getAreaBySuburbs(suburb_id),
      2,
    );
  }

  getAreaById(area_id: number) {
    return this.shipperService.getAreaById(area_id);
  }
}
