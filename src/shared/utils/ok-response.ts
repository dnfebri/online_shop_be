import { HttpStatus } from '@nestjs/common';

export interface OkResponse<T> {
  statusCode: number;
  data: T;
  message: string;
}

export const okTransform = <T>(
  data: T,
  message = 'Success',
  statusCode: number = HttpStatus.OK,
): OkResponse<T> => {
  return {
    statusCode,
    data,
    message,
  };
};
