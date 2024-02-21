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
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { NullableType } from 'src/shared/types/nullable.type';
import { RoleService } from './role.service';
import { CreateRoleDto } from './dto/create-role.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { AdminRole } from 'src/entities/admin-role.entity';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { PERMISSIONS } from 'src/enums';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';

@ApiTags('Role')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/roles',
})
export class RoleController {
  constructor(private roleService: RoleService) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get('/permissions')
  @HttpCode(HttpStatus.OK)
  getPermissions(): OkResponse<PERMISSIONS[]> {
    return okTransform(Object.values(PERMISSIONS));
  }

  @SerializeOptions({
    groups: ['admin', 'role'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<AdminRole>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.roleService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @SerializeOptions({
    groups: ['admin', 'role'],
  })
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number): Promise<NullableType<AdminRole>> {
    return await this.roleService.findOne({ id: id });
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createRoledto: CreateRoleDto,
    @SessionAdmin() admin: Admin,
  ): Promise<AdminRole> {
    return await this.roleService.create(createRoledto, admin);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: number,
    @Body() updateRoleDto: UpdateRoleDto,
    @SessionAdmin() admin: Admin,
  ): Promise<AdminRole> {
    return await this.roleService.update(updateRoleDto, id, admin);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id') id: number,
    @SessionAdmin() admin: Admin,
  ): Promise<void> {
    return await this.roleService.softDelete(id, admin);
  }
}
