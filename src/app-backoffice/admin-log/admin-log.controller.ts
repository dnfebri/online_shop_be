import {
  Controller,
  DefaultValuePipe,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Query,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { AdminLogService } from './admin-log.service';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AdminLog } from 'src/entities/admin-log.entity';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { ACTION_TYPE } from 'src/enums/log.enum';

@ApiTags('Admin Log')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  path: '/backoffice/admin-log',
  version: '1',
})
export class AdminLogController {
  constructor(private adminLogService: AdminLogService) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'action_type', required: false })
  @ApiQuery({ name: 'name', required: false })
  @ApiQuery({ name: 'role', required: false })
  @ApiQuery({ name: 'created_at', required: false })
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Query('action_type') action_type?: ACTION_TYPE,
    @Query('role') role?: string,
    @Query('created_at') created_at?: Date[],
    @Query('name') name?: string,
  ): Promise<InfinityPaginationResultType<AdminLog>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.adminLogService.findManyWithPagination({
        page,
        limit,
        action_type,
        created_at,
        role,
        name,
      }),
      { page, limit },
    );
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number) {
    return this.adminLogService.findOne({ id });
  }
}
