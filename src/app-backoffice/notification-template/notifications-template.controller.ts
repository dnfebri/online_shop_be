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
import { NullableType } from 'src/shared/types/nullable.type';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { AuthGuard } from '@nestjs/passport';
import { NotificationTemplate } from 'src/entities/notifications-template.entity';
import { CreateNotificationTemplateDto } from './dto/create-notification-template.dto';
import { UpdateNotificationTemplateDto } from './dto/update-notification-template.dto';
import { NotificationTemplateService } from './notification-template.service';

@ApiTags('Backoffice Notifications Template')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@Controller({
  version: '1',
  path: '/backoffice/notification-templates',
})
export class NotificationTemplateController {
  constructor(
    private notificationTemplateService: NotificationTemplateService,
  ) {}

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  async create(
    @Body() data: CreateNotificationTemplateDto,
  ): Promise<NotificationTemplate> {
    return await this.notificationTemplateService.create(data);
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
    @Param('id') id: string,
  ): Promise<NullableType<NotificationTemplate>> {
    return await this.notificationTemplateService.findById({ id: id });
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.OK)
  @Put(':id')
  async update(
    @Body() data: UpdateNotificationTemplateDto,
    @Param('id') id: string,
  ): Promise<NotificationTemplate> {
    return await this.notificationTemplateService.update(data, id);
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id') id: string): Promise<void> {
    return await this.notificationTemplateService.softDelete(id);
  }
}
