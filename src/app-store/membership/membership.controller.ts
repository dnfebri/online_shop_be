import {
  Body,
  Controller,
  Get,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { User } from 'src/entities/user.entity';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { MembershipService } from './membership.service';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Membership')
@Controller({
  path: 'membership',
  version: '1',
})
export class MembershipController {
  constructor(private readonly membershipService: MembershipService) {}

  @Get('/')
  async getMembership(@SessionUser() user: User): Promise<OkResponse<any>> {
    return okTransform(
      await this.membershipService.getCurrentMembership(user.id),
    );
  }

  @Post('/')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'ktp', maxCount: 1 },
      { name: 'passbook', maxCount: 1 },
    ]),
  )
  async saveMembership(
    @SessionUser() user: User,
    @UploadedFiles()
    files: {
      ktp: Express.Multer.File[];
      passbook: Express.Multer.File[];
    },
    @Body() payload: CreateMembershipDto,
  ): Promise<OkResponse<any>> {
    payload.ktp = files.ktp[0];
    payload.passbook = files.passbook[0];
    return okTransform(
      await this.membershipService.create(payload, user),
      'Register Membership successfully',
    );
  }
}
