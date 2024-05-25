import {
  Body,
  Controller,
  NotFoundException,
  Param,
  Post,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { CreateMembershipDto } from 'src/app-store/membership/dto/create-membership.dto';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { MembershipUserService } from './membership-user.service';
import { UsersService } from 'src/app-store/user/users.service';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@ApiBearerAuth()
@ApiTags('Membership User')
@UseGuards(AuthAdminGuard)
@Controller({
  path: '/backoffice/membership-user',
  version: '1',
})
@SerializeOptions({
  groups: ['admin'],
})
export class MembershipUserController {
  constructor(
    private readonly membershipUserService: MembershipUserService,
    private readonly userService: UsersService,
  ) {}

  @Post('/:id')
  async saveMembership(
    @Param('id') id: string,
    @Body() payload: CreateMembershipDto,
  ): Promise<OkResponse<object>> {
    const user = await this.userService.findOne({
      id: id,
    });
    if (!user) throw new NotFoundException('User not found');

    return okTransform(
      await this.membershipUserService.create(payload, user),
      'Register Membership successfully',
    );
  }
}
