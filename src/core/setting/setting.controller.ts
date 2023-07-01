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
import {
  SETTING_EASYWA,
  SETTING_SHIPPER,
  SETTING_XENDIT,
} from 'src/shared/constants';
import { SettingEasywaDto } from './dto/setting-easywa.dto';
import { SettingXenditDto } from './dto/setting-xendit.dto';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { SettingShipperDto } from './dto/setting-shipper.dto';

@ApiTags('Setting')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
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

  @Post('/xendit')
  @HttpCode(HttpStatus.NO_CONTENT)
  async saveXendit(
    @Body() payload: SettingXenditDto,
  ): Promise<OkResponse<void>> {
    return okTransform(
      await this.settingService.save({
        key: SETTING_XENDIT,
        value: JSON.stringify(payload),
      }),
      undefined,
      HttpStatus.NO_CONTENT,
    );
  }

  @Post('/shipper')
  @HttpCode(HttpStatus.NO_CONTENT)
  async saveShipper(
    @Body() payload: SettingShipperDto,
  ): Promise<OkResponse<void>> {
    return okTransform(
      await this.settingService.save({
        key: SETTING_SHIPPER,
        value: JSON.stringify(payload),
      }),
      undefined,
      HttpStatus.NO_CONTENT,
    );
  }
}
