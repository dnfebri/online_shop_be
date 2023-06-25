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

    const errorResponse = {
      status_code: status,
      message: exception.message || 'Internal server error',
    };

    if (exception.getResponse()['errors']) {
      errorResponse['errors'] = exception.getResponse()['errors'];
    }

    response.status(status).json(errorResponse);
  }
}
