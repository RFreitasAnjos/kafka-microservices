import { Module } from '@nestjs/common';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { UsersController } from './controllers/users/users.controller';
import { MarketController } from './controllers/Market/market.controller';
import { UsersService } from './services/users/app.service';
import { MarketService } from './services/market/market.service';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ClientsModule.register([
      {
        name: 'USER_SERVICE',
        transport: Transport.KAFKA,
        options: {
          client: {
            clientId: 'gateway',
            brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
          },
          consumer: {
            groupId: 'gateway-consumer',
          },
        },
      },
      {
        name: 'MARKET_SERVICE',
        transport: Transport.KAFKA,
        options: {
          client: {
            clientId: 'gateway-market',
            brokers: [process.env.KAFKA_BROKER || 'localhost:9092'],
          },
          consumer: {
            groupId: 'gateway-market-consumer',
          },
        },
      },
    ]),
  ],
  controllers: [UsersController, MarketController],
  providers: [UsersService, MarketService],
})
export class AppModule {}
