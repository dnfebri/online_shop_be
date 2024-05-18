import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { User } from '../../entities/user.entity';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { CartService } from './cart.service';
import { Cart } from 'src/entities/cart.entity';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';
import { CartInterface } from './cart.interface';
import { BuyAgainDTO } from './dto/buy-again.dto';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Cart')
@Controller({
  path: 'guest/carts',
  version: '1',
})
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get()
  @SerializeOptions({
    groups: ['me'],
  })
  async find(@SessionUser() user: User): Promise<OkResponse<CartInterface[]>> {
    return okTransform(await this.cartService.getAll(user, false, true));
  }

  @Post()
  async create(
    @Body() createCartDto: CreateCartDto,
    @SessionUser() user: User,
  ): Promise<OkResponse<Cart>> {
    return okTransform(await this.cartService.create(createCartDto, user));
  }

  @Post('buy-again')
  async buyAgain(
    @Body() payload: BuyAgainDTO,
    @SessionUser() user: User,
  ): Promise<OkResponse<Cart[]>> {
    return okTransform(await this.cartService.buyAgain(payload, user));
  }

  @Patch('toggle')
  async toggle(
    @SessionUser() user: User,
  ): Promise<OkResponse<CartInterface[]>> {
    return okTransform(await this.cartService.toggle(user));
  }

  @Delete('selected')
  async deleteSelected(@SessionUser() user: User): Promise<OkResponse<Cart[]>> {
    return okTransform(await this.cartService.deleteSelected(user));
  }

  @Patch(':id')
  async update(
    @Param('id') id: number,
    @Body() updateCartDto: UpdateCartDto,
    @SessionUser() user: User,
  ): Promise<OkResponse<Cart>> {
    return okTransform(await this.cartService.update(id, updateCartDto, user));
  }

  @Delete(':id')
  async remove(
    @Param('id') id: number,
    @SessionUser() user: User,
  ): Promise<OkResponse<Cart>> {
    return okTransform(await this.cartService.delete(id, user));
  }
}
