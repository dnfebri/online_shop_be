import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  Request,
  SerializeOptions,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { ApiBearerAuth, ApiConsumes, ApiQuery, ApiTags } from '@nestjs/swagger';
import { CreatePaymentDto } from './dto/create-payments.dto';
import { NullableType } from 'src/shared/types/nullable.type';
import { UpdatePaymentDto } from './dto/update-payments.dto';
import { Payment } from 'src/entities/payment.entity';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';
import { AdminLogService } from '../admin-log/admin-log.service';
import { customPagination } from 'src/shared/utils/pagination';
import { PaginationResultType } from 'src/shared/types/pagination-result.type';
import { HowToPayDto } from './dto/update-howToPay.dto';

@ApiTags('Payments')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/payments',
})
export class PaymentsController {
  constructor(
    private paymentService: PaymentsService,
    private adminLogService: AdminLogService,
  ) {}

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('img'))
  async create(
    @UploadedFile() file: Express.Multer.File,
    @Body() data: CreatePaymentDto,
    @Request() req: any,
  ): Promise<Payment> {
    data.img = file;
    const res = await this.paymentService.create(data);
    if (res)
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'create',
        action: `create -> payment method -> ${data.name}`,
      });
    return res;
  }

  @SerializeOptions({
    groups: ['admin', 'payment'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<PaginationResultType<Payment>> {
    if (limit > 50) {
      limit = 50;
    }

    const [data, count] = await this.paymentService.findManyWithPagination({
      page,
      limit,
    });
    return customPagination(data, count, { page, limit });
  }

  @SerializeOptions({
    groups: ['admin', 'payment'],
  })
  @HttpCode(HttpStatus.OK)
  @Get('/search/:name')
  async fillterByName(
    @Param('name') name: string,
  ): Promise<NullableType<Payment[]>> {
    return await this.paymentService.fillterPaymentsByName(name);
  }

  @SerializeOptions({ groups: ['admin', 'payment'] })
  @HttpCode(HttpStatus.OK)
  @Get(':id')
  async findOne(@Param('id') id: number): Promise<NullableType<Payment>> {
    return await this.paymentService.findById({ id: id });
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.OK)
  @Put(':id')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('img'))
  async update(
    @UploadedFile() file: Express.Multer.File,
    @Body() data: UpdatePaymentDto,
    @Param('id') id: number,
    @Request() req: any,
  ): Promise<Payment> {
    data.img = file;

    const payment = await this.paymentService
      .findOne({
        id: id,
      })
      .then((res) => {
        return res;
      })
      .catch(() => {
        throw new NotFoundException();
      });

    const res = await this.paymentService.update(id, data);

    if (res) {
      // const { __typename, audit_trail, ...oldPayment } = await payment;
      // delete (await payment).__typename;
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'update',
        action: `update -> payment method -> ${payment.name}`,
        old: {
          img: payment.img,
          code: payment.code,
          name: payment.name,
          group: payment.group,
          fee_flat: payment.fee_flat,
          provider: payment.provider,
          is_active: payment.is_active,
          max_amount: payment.max_amount,
          min_amount: payment.min_amount,
          fee_percentage: payment.fee_percentage,
        },
        new: {
          ...data,
          img: data.img ? file.originalname : 'Tidak merubah gambar',
        },
      });
    }
    return res;
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.OK)
  @Put(':id/how-to-pay')
  async updateHowToPay(
    @Body() data: HowToPayDto,
    @Param('id') id: number,
  ): Promise<Payment> {
    const res = await this.paymentService.updateHowToPay(id, data);
    return res;
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id') id: number, @Request() req: any): Promise<void> {
    const payment = this.paymentService.findOne({ id });
    await this.adminLogService.createLog({
      name: req.user.name,
      role: req.user.role.name,
      action_type: 'delete',
      action: `delete -> payment method -> ${(await payment).name}`,
    });
    return await this.paymentService.remove(id);
  }
}
