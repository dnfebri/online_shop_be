import { Body, Controller, Post } from '@nestjs/common';
import { PusherService } from './pusher.service';
import { ApiTags } from '@nestjs/swagger';

@ApiTags('Pusher')
@Controller({
  path: '/backoffice/pusher',
  version: '1',
})
export class PusherController {
  constructor(private pusherService: PusherService) {}
  @Post('pesan')
  async pesan(@Body('pesan') pesan: string) {
    console.log(pesan);
    await this.pusherService.trigger('test', 'pesan', { msg: `${pesan}` });
    return [];
  }
}
