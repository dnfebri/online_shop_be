import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  InternalServerErrorException,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Request,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { CreateUpdateFeaturesDto } from './dto/create-update-features.dto';
import { UpdateFeaturesService } from './update-features.service';
import { AdminLogService } from '../admin-log/admin-log.service';
import { UpdateFeatures } from 'src/entities/update-features.entity';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { customPagination } from 'src/shared/utils/pagination';
import { NullableType } from 'src/shared/types/nullable.type';

@ApiTags('UpdateFeatures')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/update-features',
})
export class UpdateFeaturesController {
  constructor(
    private readonly updateFeatureService: UpdateFeaturesService,
    private readonly adminLogService: AdminLogService,
  ) {}

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(
    @Body() data: CreateUpdateFeaturesDto,
    @Request() req: any,
  ): Promise<UpdateFeatures> {
    const res = await this.updateFeatureService.create(data);
    if (res) {
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'create',
        action: `create -> update feature -> ${data.name}`,
      });
    }
    return res;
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
    @Request() req: any,
  ): Promise<UpdateFeatures> {
    const updateFeature = await this.updateFeatureService.findOne({ id: id });
    if (!updateFeature) throw new NotFoundException();
    const res = await this.updateFeatureService.update(id, payload);
    if (res) {
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'update',
        action: `update -> Update Feature -> ${updateFeature.name}`,
        old: {
          name: updateFeature.name,
          start: updateFeature.start,
          end: updateFeature.end,
          messages: updateFeature.messages,
        },
        new: {
          name: payload.name,
          start: payload.start,
          end: payload.end,
          messages: payload.messages,
        },
      });
    }
    return res;
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async deleteUpdateFeature(
    @Param('id') id: number,
    @Request() req: any,
  ): Promise<void> {
    const updateFeatures = await this.updateFeatureService.findOne({ id: id });
    if (!updateFeatures) throw new NotFoundException();
    try {
      await this.updateFeatureService.delete(id);
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'delete',
        action: `delete -> update features -> ${updateFeatures.name}`,
      });
    } catch (error) {
      throw new InternalServerErrorException(0);
    }
  }
}
