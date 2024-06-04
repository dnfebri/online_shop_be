import { Controller, Post, UseGuards } from '@nestjs/common';
import { PurchaseService } from './purchase.service';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';

@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@ApiTags('Purchase')
@Controller({
  version: '1',
  path: '/backoffice/purchase',
})
export class PurchaseController {
  constructor(private readonly purchaseService: PurchaseService) {}

  @Post('create-order')
  async createOrder(): Promise<OkResponse<any>> {
    return okTransform(await this.purchaseService.createOrder());
  }
}
