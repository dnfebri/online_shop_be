import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';

import { catchError, lastValueFrom, map } from 'rxjs';
import { AxiosError } from 'axios';
import { SettingService } from 'src/core/setting/setting.service';
import { SETTING_XENDIT } from 'src/shared/constants';
import { XenditAuth, XenditBalance, XenditError } from './xendit.interface';
import { XenditEndpoint } from './endpoint.enum';

@Injectable()
export class XenditService {
  private readonly logger = new Logger(XenditService.name);
  private readonly HOSTNAME = 'https://api.xendit.co';
  private readonly KEY = SETTING_XENDIT;

  constructor(
    private readonly httpService: HttpService,
    private readonly settingService: SettingService,
  ) {}

  async getAuthorization(): Promise<string> {
    const apiKey = await this.settingService
      .findByKey<XenditAuth>(this.KEY)
      .then((value) => value.apiKey)
      .catch((error) => {
        this.logger.error(error?.message ?? 'Error when get api key');
        throw new Error('Cannot get API Key');
      });
    return `Basic ${Buffer.from(`${apiKey}:`).toString('base64')}`;
  }

  async getBalance(): Promise<XenditBalance | void> {
    const token = await this.getAuthorization();
    return await lastValueFrom(
      this.httpService
        .get<XenditBalance>(this.HOSTNAME + XenditEndpoint.BALANCE, {
          headers: {
            Authorization: token,
          },
        })
        .pipe(
          map((response) => response.data),
          catchError((error: AxiosError<XenditError>) => {
            this.logger.error(error.response?.data.message);
            return Promise.reject('Error when communicate to vendor');
          }),
        ),
    );
  }
}
