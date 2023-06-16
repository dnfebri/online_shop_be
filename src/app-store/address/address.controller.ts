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
import { AuthGuard } from '@nestjs/passport';
import { CreateAddressDto } from './dto/create-address.dto';
import { Address } from './entities/address.entity';
import { UpdateAddressDto } from './dto/update-address.dto';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { User } from '../user/entities/user.entity';

@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@ApiTags('Address')
@Controller({
  path: 'address',
  version: '1',
})
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @Get()
  find(@SessionUser() user: User): Promise<Address[]> {
    return this.addressService.getAll(user);
  }

  @Post()
  create(
    @Body() createAddressDto: CreateAddressDto,
    @SessionUser() user: User,
  ): Promise<Address> {
    return this.addressService.create(createAddressDto, user);
  }

  @Patch(':id')
  update(
    @Param('id') id: number,
    @Body() updateAddressDto: UpdateAddressDto,
    @SessionUser() user: User,
  ): Promise<Address> {
    return this.addressService.update(id, updateAddressDto, user);
  }

  @Delete(':id')
  remove(@Param('id') id: number, @SessionUser() user: User): Promise<Address> {
    return this.addressService.delete(id, user);
  }
}
