import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Post,
  SerializeOptions,
} from '@nestjs/common';
import { GuestService } from './guest.service';
import { ApiTags } from '@nestjs/swagger';
import { OrderCreateDto } from './dto/order-crete.dto';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { User } from 'src/entities/user.entity';
import { AddressCreateDto } from './dto/address-create.dto';
import { AddressService } from 'src/app-store/address/address.service';
import { UserService } from '../user/user.service';

@ApiTags('Guest')
@Controller({
  path: 'backlink/guest',
  version: '1',
})
@Controller('guest')
export class GuestController {
  constructor(
    private guestService: GuestService,
    private readonly userService: UserService,
    private readonly addressService: AddressService,
  ) {}

  @SerializeOptions({
    groups: ['me'],
  })
  @Post()
  @HttpCode(HttpStatus.OK)
  async createOrder(
    @Body() payload: OrderCreateDto,
  ): Promise<OkResponse<User>> {
    return okTransform(await this.guestService.createOrder(payload));
  }

  @Post('address/add')
  @HttpCode(HttpStatus.OK)
  async createAddress(@Body() addressCreateDto: AddressCreateDto) {
    const user = await this.userService.findOne({
      phone: addressCreateDto.phone,
    });
    if (!user) {
      throw new NotFoundException(`User not found`);
    }
    return await this.addressService.create(addressCreateDto, user);
    // return okTransform('oke');
  }
}
