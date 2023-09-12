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
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { CreateFlashSaleDTO } from './create-flash-sale.dto';
import { FlashSale } from 'src/entities/flash-sale.entity';
import { FlashSaleService } from './flash-sale.service';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { NullableType } from 'src/shared/types/nullable.type';
import { UpdateFlashSaleDTO } from './update-flash-sale.dto';

@ApiTags('Flash Sale')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  path: '/backoffice/flash-sale',
  version: '1',
})
export class FlashSaleController {
  constructor(private flashSaleService: FlashSaleService) {}
  @Post('/')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() data: CreateFlashSaleDTO,
    // @Request() req: any,
  ): Promise<FlashSale> {
    const res = await this.flashSaleService.create(data);
    // if (res) {
    //   await this.adminLogService.createLog({
    //     name: req.user.name,
    //     role: req.user.role.name,
    //     action_type: 'create',
    //     action: `create -> admin -> ${createAdminDto.name}`,
    //   });
    // }
    return res;
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<FlashSale>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.flashSaleService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findBy(@Param('id') id: number): Promise<NullableType<FlashSale>> {
    return await this.flashSaleService.findOne({ id: id });
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: number,
    @Body() payload: UpdateFlashSaleDTO,
    // @Request() req: any,
  ): Promise<FlashSale> {
    const res = await this.flashSaleService.update(id, payload);
    // if (res) {
    //   if (!updateAdminDto.password)
    //     await this.adminLogService.createLog({
    //       name: req.user.name,
    //       role: req.user.role.name,
    //       action_type: 'update',
    //       action: `update -> admin -> ${admin.name}`,
    //       old: { name: admin.name, email: admin.email, role_id: admin.role.id },
    //       new: { ...updateAdminDto },
    //     });
    //   else
    //     await this.adminLogService.createLog({
    //       name: req.user.name,
    //       role: req.user.role.name,
    //       action_type: 'update',
    //       action: `update -> admin -> password -> ${admin.name}`,
    //     });
    // }
    return res;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Param('id') id: number,
    // @Request() req: any
  ): Promise<void> {
    // const admin = await this.findBy(id);
    // await this.adminLogService.createLog({
    //   name: req.user.name,
    //   role: req.user.role.name,
    //   action_type: 'delete',
    //   action: `delete -> admin -> ${admin?.name}`,
    // });
    return await this.flashSaleService.delete(id);
  }
}
