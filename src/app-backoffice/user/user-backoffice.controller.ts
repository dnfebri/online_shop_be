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
  Put,
  Query,
  SerializeOptions,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { UserService } from './user-backoffice.service';
import { InfinityPaginationResultType } from 'src/shared/types/infinity-pagination-result.type';
import { User } from 'src/app-store/user/entities/user.entity';
import { infinityPagination } from 'src/shared/utils/infinity-pagination';
import { AuthGuard } from '@nestjs/passport';
import { NullableType } from 'src/shared/types/nullable.type';
import { UpdateUserBackofficeDto } from './dto/update-user-backoffice.dto';

@ApiBearerAuth()
@ApiTags('UserBackoffice')
@UseGuards(AuthGuard('jwt'))
@Controller({
  path: 'backoffice/user',
  version: '1',
})
export class UserController {
  constructor(private userBackofficeService: UserService) {}

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiQuery({ name: 'page', required: true, example: 1 })
  @ApiQuery({ name: 'limit', required: true, example: 10 })
  async findAll(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
  ): Promise<InfinityPaginationResultType<User>> {
    if (limit > 50) {
      limit = 50;
    }

    return infinityPagination(
      await this.userBackofficeService.findManyWithPagination({
        page,
        limit,
      }),
      { page, limit },
    );
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async findBy(@Param('id') id: string): Promise<NullableType<User>> {
    return await this.userBackofficeService.findById({ id: id });
  }

  @SerializeOptions({
    groups: ['admin'],
  })
  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Body() updateUserDto: UpdateUserBackofficeDto,
    @Param('id') id: string,
  ): Promise<User> {
    return await this.userBackofficeService.update(updateUserDto, id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string): Promise<void> {
    return await this.userBackofficeService.softDelete(id);
  }
}
