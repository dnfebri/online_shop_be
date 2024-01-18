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
  Request,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { Admin } from '../../entities/admin.entity';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { NullableType } from 'src/shared/types/nullable.type';
import { CreateAdminDto } from './dto/create-admin.dto';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { AdminLogService } from '../admin-log/admin-log.service';
import { ChangePasswordDTO } from './dto/change-password.dto';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  path: '/backoffice/admins',
  version: '1',
})
export class AdminController {
  constructor(
    private adminService: AdminService,
    private adminLogService: AdminLogService,
  ) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<Admin>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.adminService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @SerializeOptions({
    groups: ['admin', 'admin'],
  })
  @HttpCode(HttpStatus.OK)
  @Get('/search/:name')
  async fillterByName(
    @Param('name') name: string,
  ): Promise<NullableType<Admin[]>> {
    return await this.adminService.fillterAdminByName(name);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findBy(@Param('id') id: string): Promise<NullableType<Admin>> {
    return await this.adminService.findOne({ id });
  }

  @Put('/change-password-user/:user_id')
  @HttpCode(HttpStatus.OK)
  async changePasswordUser(
    @Param('user_id') user_id: string,
    @Body() payload: ChangePasswordDTO,
  ) {
    return await this.adminService.changePasswordUser(user_id, payload);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Post('/')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createAdminDto: CreateAdminDto,
    @Request() req: any,
  ): Promise<Admin> {
    const res = await this.adminService.create(createAdminDto);
    if (res) {
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'create',
        action: `create -> admin -> ${createAdminDto.name}`,
      });
    }
    return res;
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() updateAdminDto: UpdateAdminDto,
    @Request() req: any,
  ): Promise<Admin> {
    const admin = await this.adminService.findOne({ id });
    const res = await this.adminService.update(id, updateAdminDto);
    if (res) {
      if (!updateAdminDto.password)
        await this.adminLogService.createLog({
          name: req.user.name,
          role: req.user.role.name,
          action_type: 'update',
          action: `update -> admin -> ${admin.name}`,
          old: { name: admin.name, email: admin.email, role_id: admin.role.id },
          new: { ...updateAdminDto },
        });
      else
        await this.adminLogService.createLog({
          name: req.user.name,
          role: req.user.role.name,
          action_type: 'update',
          action: `update -> admin -> password -> ${admin.name}`,
        });
    }
    return res;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id') id: string, @Request() req: any): Promise<void> {
    const admin = await this.findBy(id);
    await this.adminLogService.createLog({
      name: req.user.name,
      role: req.user.role.name,
      action_type: 'delete',
      action: `delete -> admin -> ${admin?.name}`,
    });
    return await this.adminService.delete(id);
  }
}
