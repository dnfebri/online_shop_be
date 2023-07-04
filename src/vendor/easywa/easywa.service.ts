import { HttpService } from '@nestjs/axios';
import { Injectable, Logger } from '@nestjs/common';
import {
  EasywaSetting,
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
import { SETTING_EASYWA } from 'src/shared/constants';

@Injectable()
export class EasywaService {
  private readonly logger = new Logger(EasywaService.name);
  private readonly HOSTNAME = 'https://api.easywa.id';
  private readonly KEY = SETTING_EASYWA;

  constructor(
    private readonly httpService: HttpService,
    private readonly settingService: SettingService,
  ) {}

  private async getCredentials(): Promise<EasywaSetting> {
    try {
      const { email, 'secret-key': secretKey } =
        await this.settingService.findByKey<EasywaSetting>(this.KEY);
      return { email, 'secret-key': secretKey };
    } catch (error) {
      this.logger.error(error?.message ?? 'Error when getting the API key');
      return Promise.reject('Unable to retrieve the API key');
    }
  }

  private async makeRequest<T>(
    method: 'GET' | 'POST',
    endpoint: string,
    body?: any,
    header?: object,
  ): Promise<T> {
    return await lastValueFrom(
      await this.getCredentials().then((credential) =>
        this.httpService
          .request<T>({
            method,
            url: this.HOSTNAME + endpoint,
            headers: {
              email: credential.email.trim(),
              'secret-key': credential['secret-key'].trim(),
              ...header,
            },
            data: body,
          })
          .pipe(
            map((response) => response.data),
            catchError((error: AxiosError<EasywaResponse>) => {
              this.logger.error(
                error.response?.data.msg ?? error.response?.data,
                error.response?.data,
              );
              return Promise.reject('Error when communicating with the vendor');
            }),
          ),
      ),
    );
  }

  async getStatus(): Promise<EasywaResponse | void> {
    return await this.makeRequest<EasywaResponse | void>(
      'GET',
      EasywaEndpoint.STATUS,
    );
  }

  async checkNumber(phone: string): Promise<boolean> {
    return await this.makeRequest<EasywaResponseCheckNumber>(
      'POST',
      EasywaEndpoint.CHECK_NUMBER,
      {
        number: phone,
      },
    )
      .then((value) => value.status)
      .catch(() => Promise.resolve(true));
  }

  async sendMessage(
    payload: EasywaSendMessagePayload,
  ): Promise<EasywaResponseSendMessage | void> {
    return await this.makeRequest<EasywaResponse | void>(
      'POST',
      EasywaEndpoint.SEND_MESSAGE,
      payload,
    );
  }

  async sendMessageGroup(
    payload: EasywaSendMessageGroupPayload,
  ): Promise<EasywaResponseSendGroup | void> {
    return await this.makeRequest<EasywaResponse | void>(
      'POST',
      EasywaEndpoint.SEND_GROUP,
      payload,
    );
  }
}
