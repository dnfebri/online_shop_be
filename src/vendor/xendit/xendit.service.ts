import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';

import { catchError, lastValueFrom, map } from 'rxjs';
import { AxiosError } from 'axios';
import { SettingService } from 'src/core/setting/setting.service';
import { SETTING_XENDIT } from 'src/shared/constants';
import { XenditEndpoint } from './endpoint.enum';
import {
  XenditAuth,
  XenditBalance,
  XenditError,
  XenditVirtualAccountPayload,
} from './intefaces';

@Injectable()
export class XenditService {
  private readonly logger = new Logger(XenditService.name);
  private readonly HOSTNAME = 'https://api.xendit.co';
  private readonly KEY = SETTING_XENDIT;

  constructor(
    private readonly httpService: HttpService,
    private readonly settingService: SettingService,
  ) {}

  private async getAuthorization(): Promise<string> {
    try {
      const { apiKey } = await this.settingService.findByKey<XenditAuth>(
        this.KEY,
      );
      return `Basic ${Buffer.from(`${apiKey}:`).toString('base64')}`;
    } catch (error) {
      this.logger.error(error?.message ?? 'Error when getting the API key');
      return Promise.reject('Unable to retrieve the API key');
    }
  }

  private async makeRequest<T>(
    method: 'GET' | 'POST',
    endpoint: string,
    body?: any,
  ): Promise<T> {
    return await lastValueFrom(
      await this.getAuthorization().then((token) =>
        this.httpService
          .request<T>({
            method,
            url: this.HOSTNAME + endpoint,
            headers: {
              Authorization: token,
            },
            data: body,
          })
          .pipe(
            map((response) => response.data),
            catchError((error: AxiosError<XenditError>) => {
              this.logger.error(
                error.response?.data.message ?? error.response?.data,
              );
              return Promise.reject('Error when communicating with the vendor');
            }),
          ),
      ),
    );
  }

  async getBalance(): Promise<XenditBalance | void> {
    return await this.makeRequest<XenditBalance | void>(
      'GET',
      XenditEndpoint.BALANCE,
    );
  }

  async createVirtualAccount(
    payload: XenditVirtualAccountPayload,
  ): Promise<any> {
    return await this.makeRequest<XenditBalance | void>(
      'POST',
      XenditEndpoint.VIRTUAL_ACCOUNT,
      payload,
    );
  }

  async createQRCode(payload: XenditVirtualAccountPayload): Promise<any> {
    return await this.makeRequest<XenditBalance | void>(
      'POST',
      XenditEndpoint.VIRTUAL_ACCOUNT,
      payload,
    );
  }
}
