import { NestFactory } from '@nestjs/core';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { AppModule } from './app.module';
import { createAppLogger } from './common/logging/winston.config';

async function bootstrap() {
  const logger = createAppLogger('notification-service');
  const app = await NestFactory.createMicroservice<MicroserviceOptions>(
    AppModule,
    {
      bufferLogs: true,
      logger,
      transport: Transport.KAFKA,
      options: {
        client: {
          clientId: 'notification-service',
          brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
        },
        consumer: {
          groupId: 'notification-service-consumer',
        },
      },
    },
  );

  app.useLogger(logger);

  await app.listen();
}
bootstrap();
