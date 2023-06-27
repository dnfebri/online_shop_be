import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';

import { AppService } from './app.service';
import { XenditService } from 'src/vendor/xendit/xendit.service';

@ApiTags('App')
@Controller()
export class AppController {
  constructor(
    private service: AppService,
    private xenditService: XenditService,
  ) {}

  @Get()
  appInfo() {
    return this.service.appInfo();
  }

  @Get('xendit')
  async xendit() {
    return await this.xenditService.createRetail({
      expected_amount: 50000,
      external_id: Math.random().toString(),
      name: 'Testing',
      retail_outlet_name: 'INDOMARET',
      is_single_use: true,
    });
  }
}
