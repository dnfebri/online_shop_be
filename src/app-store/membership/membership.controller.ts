import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Query,
  // UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { User } from 'src/entities/user.entity';
import { SessionUser } from 'src/shared/decorators/user.decorator';
import { AuthUserGuard } from 'src/shared/guards/auth.guard';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { MembershipService } from './membership.service';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { Reward } from 'src/entities/reward.entity';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { customPagination } from 'src/shared/utils/pagination';
import { IInvoiceFromRewardsOrder } from 'src/shared/types/reward.type';
import { WidgetTopAffiliateService } from 'src/app-backoffice/widget-top-affiliate/widget-top-affiliate.service';

@ApiBearerAuth()
@UseGuards(AuthUserGuard)
@ApiTags('Membership')
@Controller({
  path: 'membership',
  version: '1',
})
export class MembershipController {
  constructor(
    private readonly membershipService: MembershipService,
    private readonly widgetTopAffiliateService: WidgetTopAffiliateService,
  ) {}

  @Get('/')
  async getMembership(@SessionUser() user: User): Promise<OkResponse<any>> {
    return okTransform(
      await this.membershipService.getCurrentMembership(user.id),
    );
  }

  @Get('eligible')
  async eligible(@SessionUser() user: User): Promise<OkResponse<any>> {
    return okTransform(await this.membershipService.eligible(user));
  }

  @Get('top-membership')
  async topMembership(@SessionUser() user: User) {
    const affiliate_rank =
      await this.widgetTopAffiliateService.getRankAffiliate();
    const top_ten = await this.widgetTopAffiliateService.getTopTenAffiliate(
      affiliate_rank.top_ten,
    );
    const my_rank = await this.widgetTopAffiliateService.getMyRank(
      user,
      affiliate_rank.top_ten,
    );
    const data = {
      banner: affiliate_rank.banner,
      season: {
        no: affiliate_rank.season,
        start: affiliate_rank.start,
        end: affiliate_rank.end,
      },
      reward: affiliate_rank.reward,
      top_ten: top_ten,
      term_and_condition: affiliate_rank.term_and_condition,
      my_rank: {
        rank: my_rank.rank,
        omset: my_rank.omset,
        name: my_rank.name,
      },
    };
    return okTransform(data);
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
    // @UploadedFiles()
    // files: {
    //   ktp: Express.Multer.File[];
    //   passbook: Express.Multer.File[];
    // },
    @Body() payload: CreateMembershipDto,
  ): Promise<OkResponse<any>> {
    // payload.ktp = files.ktp[0];
    // payload.passbook = files.passbook[0];
    return okTransform(
      await this.membershipService.create(payload, user),
      'Register Membership successfully',
    );
  }

  @Patch('/')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileFieldsInterceptor([
      { name: 'ktp', maxCount: 1 },
      { name: 'passbook', maxCount: 1 },
    ]),
  )
  async update(
    @SessionUser() user: User,
    // @UploadedFiles()
    // files: {
    //   ktp: Express.Multer.File[];
    //   passbook: Express.Multer.File[];
    // },
    @Body() payload: CreateMembershipDto,
  ): Promise<OkResponse<any>> {
    // payload.ktp = files.ktp[0];
    // payload.passbook = files.passbook[0];
    return okTransform(
      await this.membershipService.update(payload, user),
      'Register Membership successfully',
    );
  }

  @Get('/rewards')
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async rewards(
    @SessionUser() user: User,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<PaginationResultType<Reward>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    const [data, total] = await this.membershipService.rewards(
      { page, limit },
      user,
    );

    return customPagination(data, total, { page, limit });
  }

  @Get('/rewards/sales')
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async rewardsSales(
    @SessionUser() user: User,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<PaginationResultType<Reward>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    const [data, total] = await this.membershipService.rewardsSales(
      { page, limit },
      user,
    );

    return customPagination(data, total, { page, limit });
  }

  @Get('/rewards/order')
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'keyword', required: false })
  async rewardsOrder(
    @SessionUser() user: User,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('keyword') keyword?: string,
  ): Promise<PaginationResultType<IInvoiceFromRewardsOrder>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;
    keyword = keyword ? keyword.toLowerCase() : undefined;

    const [data, total] = await this.membershipService.rewardsOrder(
      { page, limit, keyword },
      user,
    );

    return customPagination(data, total, { page, limit });
  }

  @Get('/items')
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'ob', example: 'total|count' })
  async rewardItems(
    @SessionUser() user: User,
    @Query('ob') ob: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<PaginationResultType<any>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;
    if (!['count', 'total'].includes(ob)) ob = 'total';

    const [data, total] = await this.membershipService.rewardItems(
      { page, limit, ob },
      user,
    );

    return customPagination(data, total, { page, limit });
  }

  @Get('/summary')
  async rewardSummary(@SessionUser() user: User): Promise<OkResponse<any>> {
    return okTransform(await await this.membershipService.rewardSummary(user));
  }

  @Get('/referrals')
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  async referrals(
    @SessionUser() user: User,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ): Promise<PaginationResultType<any>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    const [data, total] = await this.membershipService.referrals(
      { page, limit },
      user,
    );

    return customPagination(data, total, { page, limit });
  }

  @Get('/referrals/v2/')
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  @ApiQuery({ name: 'keyword', required: false })
  @ApiQuery({
    name: 'ob',
    required: false,
    example: 'level | order_amount | order_count | order_item_qty',
  })
  @ApiQuery({ name: 'sort', required: false, example: 'ASC | DESC' })
  async referralsV2(
    @SessionUser() user: User,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('keyword') keyword?: string,
    @Query('ob') ob?: string,
    @Query('sort') sort?: string,
  ) {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;
    keyword = keyword ? keyword : '';
    ob = ob ? ob : '';
    sort = sort ? sort : undefined;
    const [data, total] = await this.membershipService.referralsV2(
      { page, limit, keyword, ob, sort },
      user.id,
    );

    return customPagination(data, total, { page, limit });
  }

  @Get('/referrals/summary')
  async referralsSummary(@SessionUser() user: User): Promise<OkResponse<any>> {
    return okTransform(
      await this.membershipService.referralsV2Summary(user.id),
    );
  }
}
