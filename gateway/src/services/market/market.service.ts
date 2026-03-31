import { Inject, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { KafkaRequestService } from '../../common/kafka-request.service';

@Injectable()
export class MarketService extends KafkaRequestService implements OnModuleInit {
   constructor(
      @Inject('MARKET_SERVICE')
      private readonly marketClient: ClientKafka,
  ) {
    super(new Logger(MarketService.name));
  }
   
   async onModuleInit() {
      this.logger.log('Subscribing to Kafka reply topics for market-service');
      this.marketClient.subscribeToResponseOf('market.find-all');
      this.marketClient.subscribeToResponseOf('market.find-one');
      this.marketClient.subscribeToResponseOf('market.create');
      this.marketClient.subscribeToResponseOf('market.update');
      this.marketClient.subscribeToResponseOf('market.remove');
      await this.marketClient.connect();
      this.logger.log('Kafka client connected to market-service');
   }
   
   async findAllProducts() {
       this.logger.log('Sending market.find-all request');
       return this.sendAndHandle(this.marketClient, 'market.find-all', {}, 'Erro ao buscar produtos');
     }
   
     async findProductById(id: number) {
       this.logger.log(`Sending market.find-one request for id=${id}`);
       return this.sendAndHandle(this.marketClient, 'market.find-one', { id }, 'Erro ao buscar produto');
     }
   
     async createProduct(product: { name: string; description: string; price: number }) {
       this.logger.log(`Sending market.create request for product=${product.name}`);
       return this.sendAndHandle(this.marketClient, 'market.create', product, 'Erro ao criar produto');
     }
   
     async updateProduct(id: number, product: { name: string; description: string; price: number }) {
       this.logger.log(`Sending market.update request for id=${id}`);
       return this.sendAndHandle(this.marketClient, 'market.update', { id, product }, 'Erro ao atualizar produto');
     }
   
     async removeProduct(id: number) {
       this.logger.log(`Sending market.remove request for id=${id}`);
       return this.sendAndHandle(this.marketClient, 'market.remove', { id }, 'Erro ao remover produto');
     }
}