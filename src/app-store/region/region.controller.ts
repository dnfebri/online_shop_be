import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { RegionService } from './region.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Region')
@Controller({
  path: '/regions',
  version: '1',
})
export class RegionController {
  constructor(private readonly regionService: RegionService) {}

  @Get('province')
  async province(): Promise<OkResponse<object>> {
    return okTransform(await this.regionService.province());
  }

  @Get('province/:province_id/cities')
  async getCitiesByProvince(
    @Param('province_id') province_id: number,
  ): Promise<OkResponse<object>> {
    return okTransform(
      await this.regionService.getCitiesByProvince(province_id),
    );
  }

  @Get('city/:city_id/suburbs')
  async getSuburbsByCity(
    @Param('city_id') city_id: number,
  ): Promise<OkResponse<object>> {
    return okTransform(await this.regionService.getSuburbsByCity(city_id));
  }

  @Get('suburb/:suburb_id/areas')
  async getAreaBySuburbs(
    @Param('suburb_id') suburb_id: number,
  ): Promise<OkResponse<object>> {
    return okTransform(await this.regionService.getAreaBySuburbs(suburb_id));
  }

  @Get('area/:area_id')
  async getAreaById(
    @Param('area_id') area_id: number,
  ): Promise<OkResponse<object>> {
    return okTransform(await this.regionService.getAreaById(area_id));
  }
}
