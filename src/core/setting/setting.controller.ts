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
import { AuthGuard } from '@nestjs/passport';
import { SETTING_EASYWA } from 'src/shared/constants';
import { SettingEasywaDto } from './dto/setting-easywa.dto';

@ApiTags('Setting')
@ApiBearerAuth()
@UseGuards(AuthGuard('jwt'))
@ApiTags('Users')
@Controller({
  path: 'settings',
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

  @Post('/easywa')
  @HttpCode(HttpStatus.NO_CONTENT)
  async saveEasywa(
    @Body() payload: SettingEasywaDto,
  ): Promise<OkResponse<void>> {
    return okTransform(
      await this.settingService.save({
        key: SETTING_EASYWA,
        value: JSON.stringify(payload),
      }),
      undefined,
      HttpStatus.NO_CONTENT,
    );
  }
}
