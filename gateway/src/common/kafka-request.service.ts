import { HttpException, HttpStatus, Logger } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

export abstract class KafkaRequestService {
  protected constructor(protected readonly logger: Logger) {}

  protected async sendAndHandle<TPayload, TResult>(
    client: ClientKafka,
    topic: string,
    payload: TPayload,
    fallbackMessage: string,
  ): Promise<TResult> {
    try {
      return await firstValueFrom(client.send<TResult, TPayload>(topic, payload));
    } catch (error) {
      this.logger.error(
        `Kafka request failed for ${topic}`,
        error instanceof Error ? error.stack : undefined,
      );

      throw this.toHttpException(error, fallbackMessage);
    }
  }

  private toHttpException(error: unknown, fallbackMessage: string): HttpException {
    return new HttpException(
      {
        message: this.extractMessage(error, fallbackMessage),
        details: this.extractDetails(error),
      },
      this.extractStatus(error),
    );
  }

  private extractStatus(error: unknown): number {
    if (typeof error === 'object' && error !== null) {
      const candidate =
        (error as Record<string, unknown>).statusCode ??
        (error as Record<string, unknown>).status;

      if (typeof candidate === 'number') {
        return candidate;
      }

      if (typeof candidate === 'string' && !Number.isNaN(Number(candidate))) {
        return Number(candidate);
      }
    }

    const message = this.extractMessage(error, '');

    if (/already exists|conflict/i.test(message)) {
      return HttpStatus.CONFLICT;
    }

    if (/not found/i.test(message)) {
      return HttpStatus.NOT_FOUND;
    }

    if (/invalid|validation|bad request/i.test(message)) {
      return HttpStatus.BAD_REQUEST;
    }

    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private extractMessage(error: unknown, fallbackMessage: string): string {
    if (typeof error === 'string') {
      return error;
    }

    if (typeof error === 'object' && error !== null) {
      const candidate = (error as Record<string, unknown>).message;

      if (typeof candidate === 'string') {
        return candidate;
      }

      if (Array.isArray(candidate)) {
        return candidate.join(', ');
      }
    }

    return fallbackMessage;
  }

  private extractDetails(error: unknown): unknown {
    if (typeof error === 'object' && error !== null) {
      return (error as Record<string, unknown>).details;
    }

    return undefined;
  }
}