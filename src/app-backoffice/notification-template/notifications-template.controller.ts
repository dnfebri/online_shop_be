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
import { NullableType } from 'src/shared/types/nullable.type';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { NotificationTemplate } from 'src/entities/notification-template.entity';
import { CreateNotificationTemplateDto } from './dto/create-notification-template.dto';
import { UpdateNotificationTemplateDto } from './dto/update-notification-template.dto';
import { NotificationTemplateService } from './notification-template.service';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { AdminLogService } from '../admin-log/admin-log.service';

@ApiTags('Notifications Template')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/notification-templates',
})
export class NotificationTemplateController {
  constructor(
    private notificationTemplateService: NotificationTemplateService,
    private adminLogService: AdminLogService,
  ) {}

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(
    @Body() data: CreateNotificationTemplateDto,
    @Request() req: any,
  ): Promise<NotificationTemplate> {
    const res = await this.notificationTemplateService.create(data);
    if (res)
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'create',
        action: `create -> notification template -> ${data.key}`,
      });
    return res;
  }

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
  ): Promise<InfinityPaginationResultType<NotificationTemplate>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.notificationTemplateService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.OK)
  @Get(':id')
  async findOne(
    @Param('id') id: number,
  ): Promise<NullableType<NotificationTemplate>> {
    return await this.notificationTemplateService.findBy({ id });
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.OK)
  @Put(':id')
  async update(
    @Body() data: UpdateNotificationTemplateDto,
    @Param('id') id: number,
    @Request() req: any,
  ): Promise<NotificationTemplate> {
    const notification = await this.notificationTemplateService.findBy({ id });
    const res = await this.notificationTemplateService.update(data, id);
    // console.log('data', data);
    // console.log(notification);
    if (res)
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'update',
        action: `update -> notification template -> ${data.key}`,
        new: data,
        old: {
          key: notification?.key,
          template: notification?.template,
        },
      });
    return res;
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async delete(@Param('id') id: number, @Request() req: any): Promise<void> {
    const notification = await this.notificationTemplateService.findBy({ id });
    await this.adminLogService.createLog({
      name: req.user.name,
      role: req.user.role.name,
      action_type: 'delete',
      action: `delete -> notification template -> ${notification?.key}`,
    });
    return await this.notificationTemplateService.delete(id);
  }
}
