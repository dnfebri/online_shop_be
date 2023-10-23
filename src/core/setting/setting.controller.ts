import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Request,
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
import { AdminLogService } from 'src/app-backoffice/admin-log/admin-log.service';

@ApiTags('Setting')
@ApiBearerAuth()
@UseGuards(AuthAdminGuard)
@Controller({
  path: '/backoffice/settings',
  version: '1',
})
export class SettingController {
  constructor(
    private readonly settingService: SettingService,
    private adminLogService: AdminLogService,
  ) {}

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
    @Request() req: any,
  ): Promise<OkResponse<void>> {
    const easywa: any = await this.settingService.findByKey(SETTING_EASYWA);
    const res = okTransform(
      await this.settingService.save({
        key: SETTING_EASYWA,
        value: JSON.stringify(payload),
      }),
      undefined,
      HttpStatus.NO_CONTENT,
    );
    if (res)
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'update',
        action: `update -> setting -> easywa`,
        old: easywa
          ? {
              email: easywa.email,
              'secret-key': easywa['secret-key'],
            }
          : {
              data: 'empty data',
            },
        new: payload,
      });

    return res;
  }

  @Post('/xendit')
  @HttpCode(HttpStatus.NO_CONTENT)
  async saveXendit(
    @Body() payload: SettingXenditDto,
    @Request() req: any,
  ): Promise<OkResponse<void>> {
    const xendit: any = await this.settingService.findByKey(SETTING_XENDIT);
    const res = okTransform(
      await this.settingService.save({
        key: SETTING_XENDIT,
        value: JSON.stringify(payload),
      }),
      undefined,
      HttpStatus.NO_CONTENT,
    );

    if (res)
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'update',
        action: `update -> setting -> xendit`,
        old: xendit
          ? {
              apiKey: xendit.apiKey,
              callbackToken: xendit.callbackToken,
            }
          : { data: 'empty data' },
        new: payload,
      });

    return res;
  }

  @Post('/shipper')
  @HttpCode(HttpStatus.NO_CONTENT)
  async saveShipper(
    @Body() payload: SettingShipperDto,
    @Request() req: any,
  ): Promise<OkResponse<void>> {
    const shipper: any = await this.settingService.findByKey(SETTING_SHIPPER);
    const res = okTransform(
      await this.settingService.save({
        key: SETTING_SHIPPER,
        value: JSON.stringify(payload),
      }),
      undefined,
      HttpStatus.NO_CONTENT,
    );

    if (res)
      await this.adminLogService.createLog({
        name: req.user.name,
        role: req.user.role.name,
        action_type: 'update',
        action: `update -> setting -> shipper`,
        old: shipper
          ? {
              'x-api-key': shipper['x-api-key'],
              expeditions: shipper.expeditions,
              consigner: JSON.stringify(shipper.consigner),
              origin: JSON.stringify(shipper.origin),
            }
          : { data: 'empty data' },
        new: {
          ...payload,
          consigner: JSON.stringify(payload.consigner),
          origin: JSON.stringify(payload.origin),
        },
      });

    return res;
  }
}
