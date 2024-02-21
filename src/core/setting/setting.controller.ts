import {
  Body,
  Controller,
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
import {
  SETTING_EASYWA,
  SETTING_SHIPPER,
  SETTING_XENDIT,
} from 'src/shared/constants';
import { SettingEasywaDto } from './dto/setting-easywa.dto';
import { SettingXenditDto } from './dto/setting-xendit.dto';
import { AuthAdminGuard } from 'src/shared/guards/auth.guard';
import { SettingShipperDto } from './dto/setting-shipper.dto';
import { SessionAdmin } from 'src/shared/decorators/admin.decorator';
import { Admin } from 'src/entities/admin.entity';

@ApiTags('Setting')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  path: '/backoffice/settings',
  version: '1',
})
export class SettingController {
  constructor(private readonly settingService: SettingService) {}

  @Get(':key')
  async findByKey(@Param('key') key: string): Promise<OkResponse<void>> {
    switch (key) {
      case 'easywa':
        key = SETTING_EASYWA;
        break;

      case 'xendit':
        key = SETTING_XENDIT;
        break;

      case 'shipper':
        key = SETTING_SHIPPER;
        break;

      default:
        key = key;
        break;
    }

    return okTransform(await this.settingService.findByKey(key));
  }

  @Post('/easywa')
  @HttpCode(HttpStatus.NO_CONTENT)
  async saveEasywa(
    @Body() payload: SettingEasywaDto,
    @SessionAdmin() admin: Admin,
  ): Promise<OkResponse<void>> {
    return okTransform(
      await this.settingService.save(
        {
          key: SETTING_EASYWA,
          value: JSON.stringify(payload),
        },
        admin,
      ),
      undefined,
      HttpStatus.NO_CONTENT,
    );
  }

  @Post('/xendit')
  @HttpCode(HttpStatus.NO_CONTENT)
  async saveXendit(
    @Body() payload: SettingXenditDto,
    @SessionAdmin() admin: Admin,
  ): Promise<OkResponse<void>> {
    return okTransform(
      await this.settingService.save(
        {
          key: SETTING_XENDIT,
          value: JSON.stringify(payload),
        },
        admin,
      ),
      undefined,
      HttpStatus.NO_CONTENT,
    );
  }

  @Post('/shipper')
  @HttpCode(HttpStatus.NO_CONTENT)
  async saveShipper(
    @Body() payload: SettingShipperDto,
    @SessionAdmin() admin: Admin,
  ): Promise<OkResponse<void>> {
    return okTransform(
      await this.settingService.save(
        {
          key: SETTING_SHIPPER,
          value: JSON.stringify(payload),
        },
        admin,
      ),
      undefined,
      HttpStatus.NO_CONTENT,
    );
  }
}
