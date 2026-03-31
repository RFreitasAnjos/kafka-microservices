import { Controller, HttpException, HttpStatus } from '@nestjs/common';
import { AppService } from '../services/app.service';
import { UserUpdateDto } from 'src/dto/userUpdate.dto';
import { UserCreateDto } from 'src/dto/userCreate.dto';
import { MessagePattern, Payload, RpcException } from '@nestjs/microservices';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @MessagePattern('user.find-all')
  findAllByMessage() {
    return this.executeRpc(() => this.appService.getUsers());
  }

  @MessagePattern('user.find-one')
  findOneByMessage(@Payload() payload: { id: number }) {
    return this.executeRpc(() => this.appService.getUser(Number(payload.id)));
  }

  @MessagePattern('user.create')
  createByMessage(@Payload() payload: UserCreateDto) {
    return this.executeRpc(() => this.appService.createUser(payload));
  }

  @MessagePattern('user.update')
  updateByMessage(
    @Payload() payload: { id: number; user: UserUpdateDto },
  ) {
    return this.executeRpc(() => this.appService.updateUser(Number(payload.id), payload.user));
  }

  @MessagePattern('user.remove')
  removeByMessage(@Payload() payload: { id: number }) {
    return this.executeRpc(() => this.appService.deleteUser(Number(payload.id)));
  }

  private async executeRpc<T>(operation: () => Promise<T> | T): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (error instanceof HttpException) {
        const response = error.getResponse();
        const responseBody =
          typeof response === 'object' && response !== null
            ? (response as Record<string, unknown>)
            : { message: error.message };

        throw new RpcException({
          statusCode: error.getStatus(),
          message:
            typeof responseBody.message === 'string' || Array.isArray(responseBody.message)
              ? responseBody.message
              : error.message,
          details: responseBody.details,
        });
      }

      throw new RpcException({
        statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
        message: 'Ocorreu um erro interno ao processar a solicitacao.',
      });
    }
  }
}
