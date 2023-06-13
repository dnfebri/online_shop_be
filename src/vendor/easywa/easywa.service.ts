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

@Injectable()
export class EasywaService {
  private readonly logger = new Logger(EasywaService.name);
  private readonly HOSTNAME = 'https://api.easywa.id';

  constructor(private readonly httpService: HttpService) {}

  async getStatus({
    email,
    secretKey,
  }: EasywaAuth): Promise<EasywaResponse | void> {
    if (!email && !secretKey) return;
    return await lastValueFrom(
      this.httpService
        .get<EasywaResponse>(this.HOSTNAME + EasywaEndpoint.STATUS, {
          headers: {
            email: email.trim(),
            'secret-key': secretKey.trim(),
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

  async checkNumber(
    { email, secretKey }: EasywaAuth,
    phone: string,
  ): Promise<EasywaResponseCheckNumber | void> {
    if (!email && !secretKey) return;
    return await lastValueFrom(
      this.httpService
        .post<EasywaResponseCheckNumber>(
          this.HOSTNAME + EasywaEndpoint.CHECK_NUMBER,
          {
            number: phone,
          },
          {
            headers: {
              email: email.trim(),
              'secret-key': secretKey.trim(),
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
    { email, secretKey }: EasywaAuth,
    payload: EasywaSendMessagePayload,
  ): Promise<EasywaResponseSendMessage | void> {
    if (!email && !secretKey) return;
    return await lastValueFrom(
      this.httpService
        .post<EasywaResponseSendMessage>(
          this.HOSTNAME + EasywaEndpoint.SEND_MESSAGE,
          payload,
          {
            headers: {
              email: email.trim(),
              'secret-key': secretKey.trim(),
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
    { email, secretKey }: EasywaAuth,
    payload: EasywaSendMessageGroupPayload,
  ): Promise<EasywaResponseSendGroup | void> {
    if (!email && !secretKey) return;
    return await lastValueFrom(
      this.httpService
        .post<EasywaResponseSendGroup>(
          this.HOSTNAME + EasywaEndpoint.SEND_GROUP,
          payload,
          {
            headers: {
              email: email.trim(),
              'secret-key': secretKey.trim(),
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
