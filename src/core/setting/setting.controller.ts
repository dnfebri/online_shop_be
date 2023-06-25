import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { OkResponse, okTransform } from 'src/shared/utils/ok-response';
import { SettingService } from './setting.service';
import { AuthGuard } from '@nestjs/passport';
import { SETTING_EASYWA } from 'src/shared/constants';
import { SettingEasywaDto } from './dto/setting-easywa.dto';

@ApiTags('Backoffice Setting')
@ApiBearerAuth()
@UseGuards(AuthGuard('admin'))
@Controller({
  path: '/backoffice/settings',
  version: '1',
})
export class SettingController {
  constructor(private readonly settingService: SettingService) {}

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
