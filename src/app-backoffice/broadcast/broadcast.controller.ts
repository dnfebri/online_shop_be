import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { BroadcastService } from './broadcast.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { CreateBroadcastDto } from './dto/create-broadcast.dto';

@ApiBearerAuth()
@ApiTags('Broadcast')
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/broadcast',
})
export class BroadcastController {
  constructor(private broadcastService: BroadcastService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async broadcastToAllUser(@Body() payload: CreateBroadcastDto) {
    return await this.broadcastService.toAllUser(payload);
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  async broadcastToAllMembership(@Body() payload: CreateBroadcastDto) {
    return await this.broadcastService.toAllMembership(payload);
  }
}
