import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import {
  EasywaAuth,
  EasywaResponse,
  EasywaResponseCheckNumber,
  EasywaResponseSendGroup,
  EasywaResponseSendMessage,
  EasywaSendMessageGroupPayload,
  EasywaSendMessagePayload,
} from './easywa.interface';
import { catchError, lastValueFrom, map } from 'rxjs';
import { EasywaEndpoint } from './endpoint.enum';
import { AxiosError } from 'axios';
import { SettingService } from 'src/core/setting/setting.service';
import { CACHE_KEY_SETTING } from 'src/shared/constants';
import { formatString } from 'src/shared/utils/string';

@Injectable()
export class EasywaService {
  private readonly logger = new Logger(EasywaService.name);
  private readonly HOSTNAME = 'https://api.easywa.id';
  private readonly CACHE_KEY = formatString(
    CACHE_KEY_SETTING.KEY,
    CACHE_KEY_SETTING.EASYWA,
  );

  constructor(
    private readonly httpService: HttpService,
    private readonly settingService: SettingService,
  ) {}

  async getStatus(): Promise<EasywaResponse | void> {
    const setting = await this.settingService.findByKey<EasywaAuth>(
      this.CACHE_KEY,
    );
    if (!setting.email && !setting['secret-key']) return;
    return await lastValueFrom(
      this.httpService
        .get<EasywaResponse>(this.HOSTNAME + EasywaEndpoint.STATUS, {
          headers: {
            email: setting.email.trim(),
            'secret-key': setting['secret-key'].trim(),
          },
        })
        .pipe(
          map((response) => response.data),
          catchError((error: AxiosError<EasywaResponse>) => {
            this.logger.error(error.response?.data?.msg);
            return Promise.resolve();
          }),
        ),
    );
  }

  async checkNumber(phone: string): Promise<EasywaResponseCheckNumber | void> {
    const setting = await this.settingService.findByKey<EasywaAuth>(
      this.CACHE_KEY,
    );
    if (!setting.email && !setting['secret-key']) return;
    return await lastValueFrom(
      this.httpService
        .post<EasywaResponseCheckNumber>(
          this.HOSTNAME + EasywaEndpoint.CHECK_NUMBER,
          {
            number: phone,
          },
          {
            headers: {
              email: setting.email.trim(),
              'secret-key': setting['secret-key'].trim(),
            },
          },
        )
        .pipe(
          map((response) => response.data),
          catchError((error: AxiosError<EasywaResponse>) => {
            this.logger.error(error.response?.data?.msg);
            return Promise.resolve();
          }),
        ),
    );
  }

  async sendMessage(
    payload: EasywaSendMessagePayload,
  ): Promise<EasywaResponseSendMessage | void> {
    const setting = await this.settingService.findByKey<EasywaAuth>(
      this.CACHE_KEY,
    );
    if (!setting.email && !setting['secret-key']) return;
    return await lastValueFrom(
      this.httpService
        .post<EasywaResponseSendMessage>(
          this.HOSTNAME + EasywaEndpoint.SEND_MESSAGE,
          payload,
          {
            headers: {
              email: setting.email.trim(),
              'secret-key': setting['secret-key'].trim(),
            },
          },
        )
        .pipe(
          map((response) => response.data),
          catchError((error: AxiosError<EasywaResponse>) => {
            this.logger.error(error.response?.data?.msg);
            return Promise.resolve();
          }),
        ),
    );
  }

  async sendMessageGroup(
    payload: EasywaSendMessageGroupPayload,
  ): Promise<EasywaResponseSendGroup | void> {
    const setting = await this.settingService.findByKey<EasywaAuth>(
      this.CACHE_KEY,
    );
    if (!setting.email && !setting['secret-key']) return;
    return await lastValueFrom(
      this.httpService
        .post<EasywaResponseSendGroup>(
          this.HOSTNAME + EasywaEndpoint.SEND_GROUP,
          payload,
          {
            headers: {
              email: setting.email.trim(),
              'secret-key': setting['secret-key'].trim(),
            },
          },
        )
        .pipe(
          map((response) => response.data),
          catchError((error: AxiosError<EasywaResponse>) => {
            this.logger.error(error.response?.data?.msg);
            return Promise.resolve();
          }),
        ),
    );
  }
}
