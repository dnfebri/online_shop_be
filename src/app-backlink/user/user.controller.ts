import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { UserService } from './user.service';
import { FindUserDto } from './dto/find-user.dto';
import { ApiTags } from '@nestjs/swagger';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { NullableType } from 'src/shared/types/nullable.type';
import { User } from 'src/entities/user.entity';

@ApiTags('UserBacklink')
@Controller({
  path: '/backlink',
  version: '1',
})
export class UserController {
  constructor(private userService: UserService) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  async findOne(
    @Body() payload: FindUserDto,
  ): Promise<OkResponse<NullableType<User>>> {
    return okTransform(
      await this.userService.findOne({ phone: payload.number }),
    );
  }
}
