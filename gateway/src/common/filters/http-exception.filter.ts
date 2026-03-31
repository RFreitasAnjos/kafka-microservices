import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    if (!response || !request) {
      throw exception;
    }

    const isHttpException = exception instanceof HttpException;
    const status = isHttpException
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse = isHttpException ? exception.getResponse() : null;
    const details =
      typeof exceptionResponse === 'object' && exceptionResponse !== null
        ? (exceptionResponse as Record<string, unknown>).details
        : undefined;

    const exceptionMessage =
      typeof exceptionResponse === 'object' && exceptionResponse !== null
        ? (exceptionResponse as Record<string, unknown>).message
        : undefined;

    const normalizedMessage = Array.isArray(exceptionMessage)
      ? exceptionMessage.join(', ')
      : typeof exceptionMessage === 'string'
        ? exceptionMessage
        : isHttpException
          ? exception.message
          : 'Erro inesperado ao processar a solicitacao.';

    const friendlyMessage =
      status === HttpStatus.BAD_REQUEST
        ? 'Os dados enviados sao invalidos. Revise os campos e tente novamente.'
        : status === HttpStatus.INTERNAL_SERVER_ERROR
          ? 'Ocorreu um erro interno ao processar a solicitacao. Tente novamente mais tarde.'
          : isHttpException
            ? normalizedMessage
            : 'Erro inesperado ao processar a solicitacao.';

    response.status(status).json({
      statusCode: status,
      message: friendlyMessage,
      details,
      timestamp: new Date().toISOString(),
      path: request.url,
    });
  }
}