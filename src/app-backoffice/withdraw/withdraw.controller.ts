import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Put,
  Query,
  SerializeOptions,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { WithdrawStatus } from 'src/enums';
import { Withdraw } from 'src/entities/withdraw.entity';
import { WithdrawService } from './withdraw.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { UpdateWithdrawDto } from './dto/update-withdraw.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';
import { customPagination } from 'src/shared/utils/pagination';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';

@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@ApiTags('Withdraw')
@Controller({
  path: 'backoffice/withdraw',
  version: '1',
})
export class WithdrawController {
  constructor(private readonly withdrawService: WithdrawService) {}

  @SerializeOptions({ groups: ['admin'] })
  @Get()
  @ApiQuery({ name: 'page', required: false })
  @ApiQuery({ name: 'limit', required: false })
  @ApiQuery({ name: 'user_id', required: false })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'reference', required: false })
  async findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('user_id') user_id?: string,
    @Query('status') status?: WithdrawStatus,
    @Query('reference') reference?: string,
  ): Promise<PaginationResultType<Withdraw>> {
    page = page ? Number(page) : 1;
    limit = limit ? Number(limit) : 10;

    if (limit > 50) {
      limit = 50;
    }

    const [data, count] = await this.withdrawService.findAll({
      page,
      limit,
      user_id,
      status,
      reference,
    });

    return customPagination(data, count, { page, limit });

    // return infinityPagination(
    //   await this.withdrawService.findAll({
    //     page,
    //     limit,
    //     user_id,
    //     status,
    //     reference,
    //   }),
    //   { page, limit },
    // );
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findOne(@Param('id') id: number): Promise<NullableType<Withdraw>> {
    return await this.withdrawService.findOne(id);
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Put(':id/paid')
  @HttpCode(HttpStatus.OK)
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file'))
  async create(
    @Param('id') id: number,
    @UploadedFile() file: Express.Multer.File,
    @Body() data: UpdateWithdrawDto,
    @SessionAdmin() admin: Admin,
  ): Promise<Withdraw> {
    data.file = file;
    return await this.withdrawService.paid(data, id, admin);
  }
}
