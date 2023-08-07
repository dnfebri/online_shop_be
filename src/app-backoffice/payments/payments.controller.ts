import {
  Body,
  Controller,
  DefaultValuePipe,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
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
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { Payment } from 'src/entities/payment.entity';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { FileInterceptor } from '@nestjs/platform-express';

@ApiTags('Payments')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  version: '1',
  path: '/backoffice/payments',
})
export class PaymentsController {
  constructor(private paymentService: PaymentsService) {}

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.CREATED)
  @Post()
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('img'))
  async create(
    @UploadedFile() file: Express.Multer.File,
    @Body() data: CreatePaymentDto,
  ): Promise<Payment> {
    data.img = file;
    return await this.paymentService.create(data);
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
  ): Promise<InfinityPaginationResultType<Payment>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.paymentService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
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
  ): Promise<Payment> {
    data.img = file;
    return await this.paymentService.update(id, data);
  }

  @SerializeOptions({ groups: ['admin'] })
  @HttpCode(HttpStatus.NO_CONTENT)
  @Delete(':id')
  async remove(@Param('id') id: number): Promise<void> {
    return await this.paymentService.remove(id);
  }
}
