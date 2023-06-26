import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AddressService } from './address.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { User } from '../../entities/user.entity';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { NullableType } from 'src/shared/types/nullable.type';
import { Address } from 'src/entities/address.entity';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Address')
@Controller({
  path: 'address',
  version: '1',
})
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @Get()
  async find(@SessionUser() user: User): Promise<OkResponse<Address[]>> {
    return okTransform(await this.addressService.getAll(user));
  }

  @Get(':id')
  async findOne(
    @Param('id') id: number,
    @SessionUser() user: User,
  ): Promise<OkResponse<NullableType<Address>>> {
    return okTransform(
      await this.addressService.findOne({ id: id, user: { id: user.id } }),
    );
  }

  @Post()
  create(
    @Body() createAddressDto: CreateAddressDto,
    @SessionUser() user: User,
  ): Promise<Address> {
    return this.addressService.create(createAddressDto, user);
  }

  @Patch(':id')
  async update(
    @Param('id') id: number,
    @Body() updateAddressDto: UpdateAddressDto,
    @SessionUser() user: User,
  ): Promise<OkResponse<Address>> {
    return okTransform(
      await this.addressService.update(id, updateAddressDto, user),
    );
  }

  @Delete(':id')
  async remove(
    @Param('id') id: number,
    @SessionUser() user: User,
  ): Promise<OkResponse<Address>> {
    return okTransform(await this.addressService.delete(id, user));
  }
}
