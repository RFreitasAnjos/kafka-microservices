import {
  Inject,
  Injectable,
  Logger,
  OnModuleInit,
} from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { KafkaRequestService } from '../../common/kafka-request.service';

@Injectable()
export class UsersService extends KafkaRequestService implements OnModuleInit {
  constructor(
    @Inject('USER_SERVICE')
    private readonly userClient: ClientKafka,
  ) {
    super(new Logger(UsersService.name));
  }

  async onModuleInit() {
    this.logger.log('Subscribing to Kafka reply topics for user-service');
    this.userClient.subscribeToResponseOf('user.find-all');
    this.userClient.subscribeToResponseOf('user.find-one');
    this.userClient.subscribeToResponseOf('user.create');
    this.userClient.subscribeToResponseOf('user.update');
    this.userClient.subscribeToResponseOf('user.remove');
    await this.userClient.connect();
    this.logger.log('Kafka client connected to user-service');
  }

  async findAll() {
    this.logger.log('Sending user.find-all request');
    return this.sendAndHandle(this.userClient, 'user.find-all', {}, 'Error fetching users');
  }

  async findOne(id: number) {
    this.logger.log(`Sending user.find-one request for id=${id}`);
    return this.sendAndHandle(this.userClient, 'user.find-one', { id }, 'Error fetching user');
  }

  async create(user: { name: string; email: string }) {
    this.logger.log(`Sending user.create request for email=${user.email}`);
    return this.sendAndHandle(this.userClient, 'user.create', user, 'Error creating user');
  }

  async update(id: number, user: { name: string; email: string }) {
    this.logger.log(`Sending user.update request for id=${id}`);
    return this.sendAndHandle(this.userClient, 'user.update', { id, user }, 'Error updating user');
  }

  async remove(id: number) {
    this.logger.log(`Sending user.remove request for id=${id}`);
    return this.sendAndHandle(this.userClient, 'user.remove', { id }, 'Error deleting user');
  }
}
