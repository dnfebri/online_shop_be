import {
  Controller,
  Get,
  Query,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';
import { UpdateFeaturesService } from './update-features.service';
import { UpdateFeatures } from 'src/entities/update-features.entity';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { customPagination } from 'src/shared/utils/pagination';
import { NullableType } from 'src/shared/types/nullable.type';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('UpdateFeatures')
@Controller({
  path: 'update-features',
  version: '1',
})
export class UpdateFeaturesController {
  constructor(private readonly updateFeatureService: UpdateFeaturesService) {}

  @SerializeOptions({ groups: ['admin'] })
  @Get()
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<PaginationResultType<UpdateFeatures>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    if (limit > 50) {
      limit = 50;
    }

    const [data, count] = await this.updateFeatureService.findAllWithPagination(
      { page, limit },
    );
    return customPagination(data, count, { page, limit });
  }

  @SerializeOptions({ groups: ['admin'] })
  @Get('/current')
  async findCurent(): Promise<NullableType<UpdateFeatures>> {
    return await this.updateFeatureService.curent();
  }
}
