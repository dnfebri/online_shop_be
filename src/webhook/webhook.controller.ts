import { Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { ApiTags } from '@nestjs/swagger';
import { XenditQRCodePayment } from 'src/vendor/xendit/intefaces/qrcode.interface';
import { XenditEWalletEvent } from 'src/vendor/xendit/intefaces/ewallet.interface';
import { XenditVirtualAccountPayment } from 'src/vendor/xendit/intefaces';

@ApiTags('Webhook')
@Controller({
  version: '1',
  path: '/webhook',
})
export class WebhookController {
  constructor(private readonly webhookService: WebhookService) {}

  @Post('/xendit/qris')
  @HttpCode(HttpStatus.OK)
  async handleXenditQRIS(payload: XenditQRCodePayment): Promise<string> {
    await this.webhookService.handleXenditQRIS(payload);
    return 'Ok';
  }

  @Post('/xendit/ewallet')
  @HttpCode(HttpStatus.OK)
  async handleXenditEWallet(payload: XenditEWalletEvent): Promise<string> {
    await this.webhookService.handleXenditEWallet(payload);
    return 'Ok';
  }

  @Post('/xendit/va')
  @HttpCode(HttpStatus.OK)
  async handleXenditVA(payload: XenditVirtualAccountPayment): Promise<string> {
    await this.webhookService.handleXenditVA(payload);
    return 'Ok';
  }
}
