import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const status = exception.getStatus();

    const errorResponse =
      exception instanceof HttpException
        ? {
            status_code: status,
            message: exception.message || 'Internal server error',
          }
        : {
            status_code: 400,
            message: 'Something wrong please contact administration',
          };

    if (exception.getResponse()['errors']) {
      errorResponse['errors'] = exception.getResponse()['errors'];
    }

    response.status(status).json(errorResponse);
  }
}
