import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';
import { CheckoutService } from './checkout.service';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { User } from 'src/entities/user.entity';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { Checkout } from './checkout.interface';
import { CreateCheckoutDto } from './dto/create-checkout.dto';
import { ShipperRateType } from 'src/vendor/shipper/shipper.enum';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Checkouts')
@Controller({
  path: 'checkouts',
  version: '1',
})
export class CheckoutController {
  constructor(private readonly checkoutService: CheckoutService) {}

  @Get('/')
  async getCurrent(@SessionUser() user: User): Promise<OkResponse<Checkout>> {
    return okTransform(await this.checkoutService.getCurrent(user));
  }

  @Post('/shipping/rate')
  async shippingRates(
    @Body('type') type: ShipperRateType,
    @Body('address_id') address_id: number,
    @SessionUser() user: User,
  ): Promise<OkResponse<any>> {
    return okTransform(
      await this.checkoutService.shippingRates(type, address_id, user),
    );
  }

  @Post('/')
  async checkout(
    @Body() payload: CreateCheckoutDto,
    @SessionUser() user: User,
  ): Promise<OkResponse<string>> {
    return okTransform(await this.checkoutService.checkout(payload, user));
  }
}
