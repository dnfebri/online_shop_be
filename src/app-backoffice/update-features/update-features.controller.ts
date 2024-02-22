import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { CreateUpdateFeaturesDto } from './dto/create-update-features.dto';
import { UpdateFeaturesService } from './update-features.service';
import { UpdateFeatures } from 'src/entities/update-features.entity';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { customPagination } from 'src/shared/utils/pagination';
import { NullableType } from 'src/shared/types/nullable.type';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';

@ApiTags('UpdateFeatures')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/update-features',
})
export class UpdateFeaturesController {
  constructor(private readonly updateFeatureService: UpdateFeaturesService) {}

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(
    @Body() data: CreateUpdateFeaturesDto,
    @SessionAdmin() admin: Admin,
  ): Promise<UpdateFeatures> {
    return await this.updateFeatureService.create(data, admin);
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.OK)
  @Get()
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'orderBy', required: true, example: 'name' })
  @ApiQuery({ name: 'sort', required: true, example: 'DESC' })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('sort') sort: 'ASC' | 'DESC' | undefined,
    @Query('orderBy') orderBy: string,
  ): Promise<PaginationResultType<UpdateFeatures>> {
    const [data, count] = await this.updateFeatureService.findAllWithPagination(
      { page, limit },
      { sort, orderBy },
    );
    return customPagination(data, count, { page, limit });
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.OK)
  @Get(':id')
  async findOne(
    @Param('id') id: number,
  ): Promise<NullableType<UpdateFeatures>> {
    return await this.updateFeatureService.findOne({ id: id });
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.OK)
  @Put(':id')
  async update(
    @Param('id') id: number,
    @Body() payload: CreateUpdateFeaturesDto,
    @SessionAdmin() admin: Admin,
  ): Promise<UpdateFeatures> {
    return await this.updateFeatureService.update(id, payload, admin);
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async deleteUpdateFeature(
    @Param('id') id: number,
    @SessionAdmin() admin: Admin,
  ): Promise<void> {
    await this.updateFeatureService.delete(id, admin);
  }
}
