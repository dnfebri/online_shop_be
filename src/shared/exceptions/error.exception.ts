import { HttpException } from '@nestjs/common';

export class ErrorException extends HttpException {
  constructor(errors: Record<string, string>, statusCode = 400) {
    super(
      {
        statusCode,
        message: 'Validation Error',
        errors,
      },
      statusCode,
    );
  }
}
