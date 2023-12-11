import { Injectable } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { User } from 'src/entities/user.entity';
import { CreateBroadcastDto } from './dto/create-broadcast.dto';
import { EasywaService } from 'src/vendor/easywa/easywa.service';

@Injectable()
export class BroadcastService {
  constructor(
    private readonly userService: UserService,
    private whatsappService: EasywaService,
  ) {}
  async toAllUser(payload: CreateBroadcastDto) {
    const user = await this.userService.findAllStatusActive();
    user.forEach(async (data: User) => {
      await this.whatsappService.sendMessage({
        message: payload.message,
        number: data.phone,
        type: 'async',
        delay: 10,
      });
    });
  }
  async toAllMembership(payload: CreateBroadcastDto) {
    const membership = await this.userService.findAllMembershipStatusActive();
    membership.forEach(async (data: User) => {
      await this.whatsappService.sendMessage({
        message: payload.message,
        number: data.phone,
        type: 'async',
        delay: 10,
      });
    });
  }
}
