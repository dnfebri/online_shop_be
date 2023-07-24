import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { WebhookService } from './webhook.service';
import { ApiTags } from '@nestjs/swagger';
import {
  XenditQRCodeEvent,
  XenditQRCodePayment,
  XenditQRCodeRefund,
} from 'src/vendor/xendit/intefaces/qrcode.interface';
// import { XenditEWalletEvent } from 'src/vendor/xendit/intefaces/ewallet.interface';
import { XenditVirtualAccountPayment } from 'src/vendor/xendit/intefaces';
import { XenditWebhookGuard } from 'src/shared/guards/xendit-webhook.guard';
import { ShipperCallback } from 'src/vendor/shipper/shipper.interface';

@ApiTags('Webhook')
@Controller({
  version: '1',
  path: '/webhook',
})
export class WebhookController {
  constructor(private readonly webhookService: WebhookService) {}

  @Post('/xendit/qrcode')
  @UseGuards(XenditWebhookGuard)
  @HttpCode(HttpStatus.OK)
  async handleXenditQRCode(
    @Body()
    payload: XenditQRCodeEvent<XenditQRCodePayment | XenditQRCodeRefund>,
  ): Promise<string> {
    await this.webhookService.handleXenditQRCode(payload);
    return 'Ok';
  }

  // @Post('/xendit/ewallet')
  // @UseGuards(XenditWebhookGuard)
  // @HttpCode(HttpStatus.OK)
  // async handleXenditEWallet(
  //   @Body() payload: XenditEWalletEvent,
  // ): Promise<string> {
  //   await this.webhookService.handleXenditEWallet(payload);
  //   return 'Ok';
  // }

  @Post('/xendit/va')
  @UseGuards(XenditWebhookGuard)
  @HttpCode(HttpStatus.OK)
  async handleXenditVA(
    @Body() payload: XenditVirtualAccountPayment,
  ): Promise<string> {
    await this.webhookService.handleXenditVA(payload);
    return 'Ok';
  }

  @Post('/shipper')
  @HttpCode(HttpStatus.OK)
  async handleShipper(@Body() payload: ShipperCallback): Promise<string> {
    await this.webhookService.handleShipper(payload);
    return 'Ok';
  }
}
