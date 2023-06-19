import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { SettingService } from './setting.service';
import { Setting } from './entities/setting.entity';
import { SaveSettingDto } from './dto/save-setting.dto';
import { AuthGuard } from '@nestjs/passport';

@ApiTags('Setting')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@ApiTags('Users')
@Controller({
  path: 'setting',
  version: '1',
})
export class SettingController {
  constructor(private readonly settingService: SettingService) {}

  @Get('/:key')
  async findByKey(@Param('key') key: string): Promise<OkResponse<Setting>> {
    if (process.env.NODE_ENV !== 'development') {
      throw new ForbiddenException('Environment not permitted');
    }
    return okTransform(await this.settingService.findByKey(key));
  }

  @Post('/:key')
  @HttpCode(HttpStatus.NO_CONTENT)
  async save(@Body() payload: SaveSettingDto): Promise<OkResponse<void>> {
    if (process.env.NODE_ENV !== 'development') {
      throw new ForbiddenException('Environment not permitted');
    }
    return okTransform(
      await this.settingService.save(payload),
      undefined,
      HttpStatus.NO_CONTENT,
    );
  }
}
