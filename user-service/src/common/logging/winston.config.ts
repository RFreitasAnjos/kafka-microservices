import { mkdirSync } from 'fs';
import { join } from 'path';
import { WinstonModule, utilities as nestWinstonModuleUtilities } from 'nest-winston';
import * as winston from 'winston';
import 'winston-daily-rotate-file';

const ensureLogDirectory = (serviceName: string) => {
  const logDirectory = join(process.cwd(), 'logs', serviceName);
  mkdirSync(logDirectory, { recursive: true });
  return logDirectory;
};

export const createAppLogger = (serviceName: string) => {
  const logDirectory = ensureLogDirectory(serviceName);

  return WinstonModule.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    defaultMeta: { service: serviceName },
    transports: [
      new winston.transports.Console({
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.ms(),
          nestWinstonModuleUtilities.format.nestLike(serviceName, {
            prettyPrint: true,
          }),
        ),
      }),
      new winston.transports.DailyRotateFile({
        dirname: logDirectory,
        filename: '%DATE%.log',
        datePattern: 'YYYY-MM-DD',
        zippedArchive: true,
        maxSize: '20m',
        maxFiles: '14d',
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.errors({ stack: true }),
          winston.format.json(),
        ),
      }),
      new winston.transports.File({
        dirname: logDirectory,
        filename: 'error.log',
        level: 'error',
        format: winston.format.combine(
          winston.format.timestamp(),
          winston.format.errors({ stack: true }),
          winston.format.json(),
        ),
      }),
    ],
  });
};