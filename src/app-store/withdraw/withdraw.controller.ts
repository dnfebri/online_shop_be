import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { WithdrawService } from './withdraw.service';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { User } from 'src/entities/user.entity';
import { Withdraw } from 'src/entities/withdraw.entity';
import { CreateWithdrawDto } from './dto/create-withdraw.dto';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Balance')
@Controller({
  path: 'balance',
  version: '1',
})
export class WithdrawController {
  constructor(private readonly withdrawService: WithdrawService) {}

  @Post('withdraw')
  async create(
    @Body() payload: CreateWithdrawDto,
    @SessionUser() user: User,
  ): Promise<OkResponse<Withdraw>> {
    return okTransform(await this.withdrawService.create(payload, user));
  }
}
