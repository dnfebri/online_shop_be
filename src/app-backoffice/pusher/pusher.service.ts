import { Injectable } from '@nestjs/common';
import * as Pusher from 'pusher';

@Injectable()
export class PusherService {
  private pusher: Pusher;
  constructor() {
    this.pusher = new Pusher({
      appId: '1658025',
      key: '5ecf8bc2d99a9c110ee5',
      secret: 'ce325c65ba1b6483ac42',
      cluster: 'ap1',
    });
  }

  async trigger(chanel: string, event: string, data: any) {
    await this.pusher.trigger(chanel, event, data);
  }
}
