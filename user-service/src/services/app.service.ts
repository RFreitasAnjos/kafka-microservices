import {
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { UserRepository } from '../repositories/app.repository';
import { UserCreateDto } from 'src/dto/userCreate.dto';
import { ClientKafka } from '@nestjs/microservices';
import { UserUpdateDto } from 'src/dto/userUpdate.dto';

@Injectable()
export class AppService implements OnModuleInit {
  private readonly logger = new Logger(AppService.name);

  constructor(
    private readonly userRepository: UserRepository,
    @Inject('NOTIFICATION_SERVICE')
    private readonly notificationClient: ClientKafka
  ) { }

  async onModuleInit() {
    await this.notificationClient.connect();
    this.logger.log('Kafka client connected to notification-service');
  }

  async getUsers() {
    try {
      this.logger.log('Fetching all users');
      return this.userRepository.find();
    } catch (error) {
      this.logger.error('Failed to fetch all users', error instanceof Error ? error.stack : undefined);
      throw new InternalServerErrorException('Erro ao buscar usuarios');
    }
  }

  async getUser(id: number) {
    try {
      this.logger.log(`Fetching user id=${id}`);
      const newUser = await this.userRepository.findOne({ where: { id } });
      if (!newUser) throw new NotFoundException('Usuario nao encontrado');
      return newUser;
    } catch (error) {
      this.logger.error(`Failed to fetch user id=${id}`, error instanceof Error ? error.stack : undefined);
      this.rethrowKnownError(error, 'Erro ao buscar usuario');
    }
  }

  async createUser(user: UserCreateDto) {
    try {
      this.logger.log(`Creating user with email=${user.email}`);
      const newUser = user;
      const existingUser = await this.userRepository.findOne({ where: { email: newUser.email } });
      if (existingUser) throw new ConflictException('Usuario ja existe');

      const createUser = await this.userRepository.save(newUser);

      this.notificationClient.emit('user.created', {
        userId: createUser.id,
        name: createUser.name,
        email: createUser.email,
      });

      this.logger.log(`Published user.created event for userId=${createUser.id}`);

      return createUser;
    } catch (error) {
      this.logger.error(`Failed to create user with email=${user.email}`, error instanceof Error ? error.stack : undefined);
      this.rethrowKnownError(error, 'Erro ao criar usuario');
    }

  }

  async deleteUser(id: number) {
    try {
      this.logger.log(`Deleting user id=${id}`);
      const user = await this.userRepository.findOne({ where: { id } });
      if (!user) throw new NotFoundException('Usuario nao encontrado');
      await this.userRepository.delete(id);
      return { message: 'Usuario removido com sucesso' };
    } catch (error) {
      this.logger.error(`Failed to delete user id=${id}`, error instanceof Error ? error.stack : undefined);
      this.rethrowKnownError(error, 'Erro ao remover usuario');
    }
  }

  async updateUser(id: number, user: UserUpdateDto) {
    try {
      this.logger.log(`Updating user id=${id}`);
      const existingUser = await this.userRepository.findOne({ where: { id } });
      if (!existingUser) throw new NotFoundException('Usuario nao encontrado');
      const updatedUser = { ...existingUser, ...user };
      await this.userRepository.save(updatedUser);
      return updatedUser;
    } catch (error) {
      this.logger.error(`Failed to update user id=${id}`, error instanceof Error ? error.stack : undefined);
      this.rethrowKnownError(error, 'Erro ao atualizar usuario');
    }
  }

  private rethrowKnownError(error: unknown, fallbackMessage: string): never {
    if (error instanceof ConflictException || error instanceof NotFoundException) {
      throw error;
    }

    throw new InternalServerErrorException(fallbackMessage);
  }
}
