import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { ErrorException } from '../exceptions/error.exception';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const status = exception.getStatus();

    const isErrorException = exception instanceof ErrorException;

    const errorResponse = {
      status_code: status,
      message: exception.message || 'Internal server error',
    };

    if (isErrorException) {
      const errorException = exception as ErrorException;
      errorResponse['errors'] = errorException.getResponse()['errors'];
    }

    response.status(status).json(errorResponse);
  }
}
