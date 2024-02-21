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
import { AdminService } from './admin.service';
import { Admin } from '../../entities/admin.entity';
import { UpdateAdminDto } from './dto/update-admin.dto';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { NullableType } from 'src/shared/types/nullable.type';
import { CreateAdminDto } from './dto/create-admin.dto';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { ChangePasswordDTO } from './dto/change-password.dto';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  path: '/backoffice/admins',
  version: '1',
})
export class AdminController {
  constructor(private adminService: AdminService) {}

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
    @SessionAdmin() admin: Admin,
  ) {
    return await this.adminService.changePasswordUser(user_id, payload, admin);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Post('/')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() createAdminDto: CreateAdminDto,
    @SessionAdmin() admin: Admin,
  ): Promise<Admin> {
    return await this.adminService.create(createAdminDto, admin);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() updateAdminDto: UpdateAdminDto,
    @SessionAdmin() session: Admin,
  ): Promise<Admin> {
    return await this.adminService.update(id, updateAdminDto, session);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('id') id: string,
    @SessionAdmin() session: Admin,
  ): Promise<void> {
    return await this.adminService.delete(id, session);
  }
}
