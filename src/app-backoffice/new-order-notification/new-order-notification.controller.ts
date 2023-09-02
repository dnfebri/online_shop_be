import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { NewOrderNotificationService } from './new-order-notification.service';

@ApiTags('New Order Notification')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  path: '/backoffice/new-order-notification',
  version: '1',
})
export class NewOrderNotificationController {
  constructor(
    private newOrderNotificationService: NewOrderNotificationService,
  ) {}
  @SerializeOptions({
    groups: ['admin'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  async getNewOrderNotification() {
    return await this.newOrderNotificationService.getNewOrderNotification();
  }

  @Put('/read/:id')
  @HttpCode(HttpStatus.OK)
  async readNotification(@Param('id') id: number) {
    return await this.newOrderNotificationService.readNotification(id);
  }
}
